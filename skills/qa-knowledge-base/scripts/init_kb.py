"""Create the default QA knowledge base layout without overwriting files."""

import argparse
from pathlib import Path
import re


DIRECTORIES = (
    "测试指南/附件",
    "测试用例/常用回归",
    "测试用例/专项回归",
    "测试用例/需求专项",
    "需求与交付/需求",
    "需求与交付/报告",
)

INDEXES = {
    "测试指南/README.md": "测试指南",
    "测试用例/README.md": "测试用例",
    "需求与交付/需求/README.md": "需求与交付清单",
    "需求与交付/报告/README.md": "测试报告",
}


def create_file(path, content):
    try:
        with path.open("x", encoding="utf-8", newline="\n") as handle:
            handle.write(content)
    except FileExistsError:
        if not path.is_file():
            raise


def initialize(parent, name):
    if (
        not name
        or name != name.strip()
        or name.endswith(".")
        or re.search(r'[<>:"/\\|?*\x00-\x1f]', name)
        or re.fullmatch(r"(?i)(CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\..*)?", name)
    ):
        raise ValueError("请提供可用作目录名的知识库名称")

    root = parent.resolve(strict=True) / name
    if root.exists() and not root.is_dir():
        raise ValueError("目标路径已被文件占用")
    for directory in DIRECTORIES:
        (root / directory).mkdir(parents=True, exist_ok=True)

    navigation = "\n".join(f"- [{title}](<{path}>)" for path, title in INDEXES.items())
    create_file(root / "README.md", f"# {name}\n\n## 导航\n\n{navigation}\n")
    create_file(
        root / "AGENTS.md",
        "# 知识库协作\n\n从 [README](README.md) 定位项目范围、资料来源和对应入口。\n"
        "按需求 ID 更新实际关联，保留源文档链接及索引中的人工内容。\n",
    )
    for path, title in INDEXES.items():
        create_file(root / path, f"# {title}\n")
    return root


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--name", required=True)
    parser.add_argument("--parent", type=Path, default=Path.cwd())
    args = parser.parse_args()
    try:
        root = initialize(args.parent, args.name)
    except (OSError, ValueError) as exc:
        parser.exit(1, f"{exc}\n")
    print(root)


if __name__ == "__main__":
    main()
