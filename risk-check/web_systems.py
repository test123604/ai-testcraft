"""Saved Web system settings for the local Ark test workspace."""
import json
import os
from tempfile import NamedTemporaryFile
from threading import Lock
from urllib.parse import urlsplit
from uuid import uuid4

import ctypes
from ctypes import wintypes
from pathlib import Path

STORE = Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "AITestCraftDemo" / "WebSystems"

class DataBlob(ctypes.Structure):
    _fields_ = [('size', wintypes.DWORD), ('data', ctypes.c_void_p)]


def protect_bytes(value, *, encrypt):
    if os.name != 'nt':
        raise ValueError('本机加密凭证需要 Windows。')
    buffer = ctypes.create_string_buffer(value)
    source = DataBlob(len(value), ctypes.addressof(buffer))
    destination = DataBlob()
    crypt = ctypes.windll.crypt32
    operation = crypt.CryptProtectData if encrypt else crypt.CryptUnprotectData
    try:
        if not operation(ctypes.byref(source), None, None, None, None, 1, ctypes.byref(destination)):
            raise ValueError('无法读写本机加密凭证，请在系统配置页重新保存。')
        return ctypes.string_at(destination.data, destination.size)
    finally:
        ctypes.memset(source.data, 0, source.size)
        if destination.data:
            if not encrypt:
                ctypes.memset(destination.data, 0, destination.size)
            ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(destination.data))


def read_file(name):
    try:
        return protect_bytes((STORE / name).read_bytes(), encrypt=False).decode('utf-8')
    except FileNotFoundError:
        return None
    except (OSError, UnicodeError):
        raise ValueError('本机测试凭证无法读取，请重新保存。') from None


FILENAME = 'ark-web-systems.dpapi'
LOCK = Lock()


def field(data, key, label, limit):
    value = data.get(key)
    if not isinstance(value, str) or not value.strip() or len(value) > limit:
        raise ValueError(f'请检查{label}。')
    return value.strip()


def dispatch(action, data):
    with LOCK:
        saved = read_file(FILENAME)
        records = json.loads(saved) if saved is not None else {}
        if action != 'list':
            key = data.get('id', '')
            if not isinstance(key, str) or (key and key not in records):
                raise ValueError('配置已移除，请刷新列表。')
            previous = records.get(key, {})
            if previous.get('revision') != data.get('revision'):
                raise ValueError('配置已更新，请重新打开页面后编辑。')
            if action == 'save':
                name = field(data, 'name', '系统名称', 80)
                url = field(data, 'url', '页面地址', 2048)
                account = field(data, 'account', '账号', 200)
                address = urlsplit(url)
                if (address.scheme not in ('http', 'https') or not address.hostname
                        or address.username is not None or any(ch.isspace() or ch == chr(92) for ch in url)):
                    raise ValueError('请输入完整的 HTTP 或 HTTPS 页面地址，账号、密码请分栏填写。')
                password = data.get('password', '')
                if not isinstance(password, str) or len(password) > 4096:
                    raise ValueError('请检查密码。')
                if not password:
                    if not previous:
                        raise ValueError('请输入密码。')
                    password = previous['password']
                records[key or uuid4().hex] = dict(name=name, url=url, account=account,
                                                    password=password, revision=uuid4().hex)
            elif action == 'delete' and previous:
                del records[key]
            else:
                raise ValueError('无效的配置操作。')
            STORE.mkdir(parents=True, exist_ok=True)
            blob = protect_bytes(json.dumps(records, ensure_ascii=False).encode('utf-8'), encrypt=True)
            with NamedTemporaryFile(dir=STORE, delete=False) as temp:
                pending = temp.name
            try:
                with open(pending, 'wb') as output:
                    output.write(blob)
                os.replace(pending, STORE / FILENAME)
            finally:
                if os.path.exists(pending):
                    os.unlink(pending)
        return {'systems': [{'id': key, **{k: item[k] for k in ('name', 'url', 'account', 'revision')}}
                            for key, item in records.items()]}
