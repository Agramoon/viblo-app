"""Pick an iPhone simulator for the UX test and print UDID=... and SIM_NAME=... lines.

Prefers a simulator that already exists for the wanted model (newest iOS first). Otherwise it
creates one, pairing the model only with an iOS runtime that lists it as supported: not every
runtime on a Mac image supports every iPhone (iOS 27.1 rejected the iPhone 18 Pro on Codemagic).
"""
import json
import os
import subprocess
import sys


def simctl(*args):
    return subprocess.check_output(["xcrun", "simctl", *args], text=True)


def version(runtime):
    return [int(p) for p in runtime["version"].split(".")]


wanted = []
for name in (os.environ.get("DEVICE"), "iPhone 18 Pro", "iPhone 17 Pro"):
    if name and name not in wanted:
        wanted.append(name)

runtimes = {
    r["identifier"]: r
    for r in json.loads(simctl("list", "runtimes", "-j"))["runtimes"]
    if r.get("isAvailable") and r.get("platform", "iOS") == "iOS" and "iOS" in r["identifier"]
}
devices = json.loads(simctl("list", "devices", "available", "-j"))["devices"]
print("iOS runtimes: " + ", ".join(sorted(r["version"] for r in runtimes.values())), file=sys.stderr)

for name in wanted:
    existing = [
        (version(runtimes[rid]), d["udid"], rid)
        for rid, ds in devices.items()
        if rid in runtimes
        for d in ds
        if d["name"] == name
    ]
    if existing:
        _, udid, rid = max(existing)
        print(f"UDID={udid}\nSIM_NAME='{name} (iOS {runtimes[rid]['version']}, preinstalled)'")
        sys.exit(0)
    for rid, rt in sorted(runtimes.items(), key=lambda kv: version(kv[1]), reverse=True):
        types = [t["identifier"] for t in rt.get("supportedDeviceTypes", []) if t["name"] == name]
        if not types:
            continue
        try:
            udid = simctl("create", f"UX {name}", types[0], rid).strip()
        except subprocess.CalledProcessError:
            continue
        print(f"UDID={udid}\nSIM_NAME='{name} (iOS {rt['version']}, created)'")
        sys.exit(0)

print("No iPhone simulator for: " + ", ".join(wanted), file=sys.stderr)
print(simctl("list", "devices", "available"), file=sys.stderr)
sys.exit(1)
