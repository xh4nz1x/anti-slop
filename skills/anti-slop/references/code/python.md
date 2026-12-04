# Python

> **TL;DR**
> - Read `requires-python`, `.python-version` and CI first. Modern syntax is only valid above that floor.
> - Safety before style: shell use, deserialization, `eval`, TLS verification, exceptions.
> - One type checker, the one the project already uses.

## Check
- Annotations: `list[int]` from Python 3.9 (PEP 585), `X | None` from 3.10 (PEP 604).
- `pathlib`, context managers, dataclasses and the standard library before a new dependency.
- Exceptions: specific types, no bare `except:`, context kept (`raise ... from`).
- `asyncio`: no blocking calls on the event loop; tasks awaited or tracked; cancellation not swallowed.
- Public functions typed.
- `eval`, `exec`, `shell=True`, `pickle` and unsafe YAML loading on outside input are defects.
- Deprecated or removed: `datetime.utcnow()` (deprecated in 3.12), `distutils` and `imp` (removed in 3.12). Confirm others in the "What's New" pages for the version in use.

## Tools
With Ruff configured, consider the pyupgrade (`UP`) and bugbear (`B`) rules for the project's target version; do not enable every rule at once. Pyright or mypy as configured. Tests with the project's runner.
