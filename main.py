import datetime
import sys

if sys.platform.startswith("win"):
    sys.stdout.reconfigure(encoding="utf-8")

def test_mcp_locally():
    now = datetime.datetime.now()

    print("_____________________________________")
    print(f"Поточна дата: {now.strftime('%Y-%m-%d')}")
    print(f"Поточний час: {now.strftime('%H:%M:%S')}")
    print(f"ISO формат: {now.isoformat()}")

if __name__ == "__main__":
    test_mcp_locally()

