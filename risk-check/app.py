"""Serve the offline order inspector on the loopback interface."""
import argparse
from decimal import Decimal
from html import escape
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
from pathlib import Path
from urllib.parse import unquote

from web_systems import dispatch as web_systems

from comparison import comparison_html, display
from evidence import cell

ROOT = Path(__file__).resolve().parent
MAX_BYTES = 1024 * 1024
ASSETS = {
    "/ark": ("web/ark.html", "text/html; charset=utf-8"),
    "/assets/ark.js": ("web/ark.js", "text/javascript; charset=utf-8"),
    "/assets/ark.css": ("web/ark.css", "text/css; charset=utf-8"),
    "/assets/ark-map.json": ("web/ark-map.json", "application/json; charset=utf-8"),
    "/": ("web/index.html", "text/html; charset=utf-8"),
    "/style.css": ("web/style.css", "text/css; charset=utf-8"),
    "/app.js": ("web/app.js", "text/javascript; charset=utf-8"),
    "/demo.json": ("demo.json", "application/json; charset=utf-8"),
}
SECURITY_POLICY = (
    "default-src 'none'; script-src 'self'; style-src 'self'; "
    "connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
)


class ReportEvidence(HTMLParser):
    """Read only the evidence block of a report. Never render the incoming HTML."""

    def __init__(self):
        super().__init__()
        self.in_summary = False
        self.summary = []
        self.expected_pre = False
        self.in_pre = False
        self.finished = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if self.finished:
            return
        if tag == "summary":
            self.in_summary = True
            self.summary.clear()
        elif tag == "pre" and self.expected_pre:
            self.in_pre = True

    def handle_endtag(self, tag):
        if tag == "summary" and self.in_summary:
            self.in_summary = False
            self.expected_pre = "".join(self.summary).strip() == "查看查询数据（原始JSON）"
        elif tag == "pre" and self.in_pre:
            self.in_pre = False
            self.finished = True
        elif tag == "details":
            self.expected_pre = False

    def handle_data(self, data):
        if self.in_summary:
            self.summary.append(data)
        if self.in_pre:
            self.parts.append(data)


def reject_constant(_):
    raise ValueError("JSON 含无效数值。")


def finite_float(raw):
    value = float(raw)
    if not math.isfinite(value):
        reject_constant(raw)
    return value


def read_snapshot(text):
    text = text.lstrip("\ufeff \t\r\n")
    if text.startswith("<"):
        report = ReportEvidence()
        report.feed(text)
        report.close()
        if not report.finished:
            raise ValueError("此报告没有可读取的原始 JSON 快照。")
        text = "".join(report.parts)
    try:
        snapshot = json.loads(text, parse_constant=reject_constant, parse_float=finite_float)
    except (json.JSONDecodeError, RecursionError):
        raise ValueError("无法读取快照，请选择有效的 JSON 或核查 HTML 报告。") from None
    if not isinstance(snapshot, dict) or not {"runs", "business_summary"} & snapshot.keys():
        raise ValueError("快照需要 runs 或 business_summary 字段。")
    for key, identifier in (("runs", "formal_run_id"), ("shadows", "shadow_run_id")):
        records = snapshot.get(key)
        if records is None:
            snapshot[key] = []
        elif not isinstance(records, list) or any(
            not isinstance(record, dict)
            or not isinstance(record.get(identifier), str)
            or not 0 < len(record[identifier]) <= 256
            or any(0xD800 <= ord(char) <= 0xDFFF for char in record[identifier])
            for record in records
        ):
            raise ValueError(f"{key} 中有无效的执行记录。")
    if len({row["formal_run_id"] for row in snapshot["runs"]}) != len(snapshot["runs"]):
        raise ValueError("快照中有重复的正式执行标识。")
    order_ids = {str(row["order_id"]) for row in snapshot["runs"] if row.get("order_id")}
    if snapshot.get("order_id"):
        order_ids.add(str(snapshot["order_id"]))
    if len(order_ids) > 1:
        raise ValueError("一个快照只能包含同一订单的执行记录。")
    return snapshot


def report_sections(snapshot, selected_id):
    runs = snapshot["runs"]
    selected = next((row for row in runs if row["formal_run_id"] == selected_id), None)
    if selected is None:
        preferred = snapshot.get("selected")
        preferred_id = preferred.get("formal_run_id") if isinstance(preferred, dict) else None
        selected = next((row for row in runs if row["formal_run_id"] == preferred_id), None)
    if selected is None and len(runs) == 1:
        selected = runs[0]
    order_id = snapshot.get("order_id") or (selected or {}).get("order_id")
    if not order_id:
        business = snapshot.get("business_evidence")
        orders = business.get("orders") if isinstance(business, dict) else None
        if isinstance(orders, list) and len(orders) == 1 and isinstance(orders[0], dict):
            order_id = orders[0].get("order_id")
    if not order_id:
        order_ids = {str(row["order_id"]) for row in runs if row.get("order_id")}
        if len(order_ids) == 1:
            order_id = order_ids.pop()

    lines = ["<h2>订单 " + escape(str(order_id or "未提供订单号")) + "</h2>"]
    lines.append("<p class='muted'>离线快照 · 结论仅覆盖导入时留存的证据</p>")
    if selected:
        cells = (
            ("执行开始时间", display(cell(selected, "formal_started_at"))),
            ("策略版本", display(cell(selected, "formal_version"))),
            ("正式决策", display(cell(selected, "formal_decision"))),
            ("策略系数", display(cell(selected, "formal_period"))),
        )
        lines.append(metric_list(cells))
        steps = selected.get("steps")
        if isinstance(steps, list) and steps:
            items = "".join(
                "<li>" + escape(str(step.get("name", "节点名称未提供"))) + " · "
                + escape(str(step.get("outcome", "执行结果未提供"))) + "</li>"
                for step in steps if isinstance(step, dict)
            )
            if items:
                lines.append("<details><summary>执行路径</summary><ol>" + items + "</ol></details>")
    elif runs:
        lines.append("<p>此订单有多次正式执行，请选择一次查看。</p>")

    business = snapshot.get("business_summary")
    if isinstance(business, dict):
        lines.append("<h3>订单级金额</h3>")
        lines.append(metric_list([
            ("保证金应收", money(business.get("due_cents"))),
            ("累计成功付款", money(business.get("successful_payment_total_cents"))),
            ("保证金余额", money(business.get("balance_cents"))),
        ]))
        lines.append("<p class='muted'>累计成功付款为快照记录值，未扣退款。</p>")

    comparison = {"selected": selected, "shadows": snapshot["shadows"], "shadows_loaded": True}
    lines.append(comparison_html(comparison))
    return "".join(lines), selected["formal_run_id"] if selected else ""


def metric_list(items):
    return "<dl class='metrics'>" + "".join(
        "<div><dt>" + escape(label) + "</dt><dd>" + escape(value) + "</dd></div>"
        for label, value in items
    ) + "</dl>"


def money(cents):
    if type(cents) is not int or abs(cents) > 10**15:
        return "待核实"
    return f"¥{Decimal(cents) / 100:,.2f}"


class Handler(BaseHTTPRequestHandler):
    def send_content(self, payload, content_type, status=200):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", SECURITY_POLICY)
        self.end_headers()
        self.wfile.write(payload)

    def send_json(self, value, status=200):
        self.send_content(json.dumps(value).encode("utf-8"),
                          "application/json; charset=utf-8", status)

    def local_request(self):
        authority = f"127.0.0.1:{self.server.server_port}"
        return self.headers.get("Host") == authority and self.headers.get("Origin") in (
            None, f"http://{authority}"
        )

    def do_GET(self):
        if not self.local_request():
            return self.send_json({"error": "请通过启动时显示的本地地址访问。"}, 403)
        if self.path not in ASSETS:
            return self.send_json({"error": "页面不存在。"}, 404)
        name, content_type = ASSETS[self.path]
        self.send_content((ROOT / name).read_bytes(), content_type)

    def do_POST(self):
        if not self.local_request():
            return self.send_json({"error": "请通过启动时显示的本地地址访问。"}, 403)
        if self.path in {"/api/ark-web-systems/" + action for action in ("list", "save", "delete")}:
            if self.headers.get_content_type() != "application/json":
                return self.send_json({"error": "需要 JSON 请求。"}, 415)
            try:
                size = int(self.headers.get("Content-Length", ""))
                if not 0 < size <= 65536:
                    raise ValueError("配置请求大小无效。")
                self.connection.settimeout(10)
                data = json.loads(self.rfile.read(size))
                if not isinstance(data, dict):
                    raise ValueError("配置请求须为对象。")
                result = web_systems(self.path.rsplit("/", 1)[-1], data)
            except (ValueError, TimeoutError, OSError, RecursionError) as error:
                return self.send_json({"error": str(error) if isinstance(error, ValueError) else "读写配置失败。"}, 400)
            return self.send_json(result)
        if self.path != "/inspect":
            return self.send_json({"error": "页面不存在。"}, 404)
        if self.headers.get_content_type() != "text/plain":
            return self.send_json({"error": "请选择 JSON 或 HTML 快照。"}, 415)
        try:
            size = int(self.headers.get("Content-Length", ""))
            if not 0 < size <= MAX_BYTES:
                raise ValueError("快照不能为空，且大小不能超过 1 MB。")
            self.connection.settimeout(10)
            text = self.rfile.read(size).decode("utf-8-sig")
        except (ValueError, TimeoutError):
            return self.send_json({"error": "无法读取文件，请上传 1 MB 以内的 UTF-8 快照。"}, 400)
        try:
            snapshot = read_snapshot(text)
            run_id = unquote(self.headers.get("X-Selected-Run", ""))
            report, selected = report_sections(snapshot, run_id)
        except (ValueError, RecursionError) as error:
            return self.send_json({"error": str(error) or "快照格式无效。"}, 400)
        self.send_json({
            "report": report,
            "selected": selected,
            "runs": [row["formal_run_id"] for row in snapshot["runs"]],
        })


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8766)
    args = parser.parse_args()
    try:
        with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
            print(f"打开 http://127.0.0.1:{server.server_port}/", flush=True)
            server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
