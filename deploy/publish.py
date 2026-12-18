#!/usr/bin/python3
"""Publish fretlab.local and refresh it when LAN addresses change."""
import ipaddress
import json
import subprocess
import time
import dbus

bus = dbus.SystemBus()
server = dbus.Interface(bus.get_object('org.freedesktop.Avahi', '/'), 'org.freedesktop.Avahi.Server')
group = dbus.Interface(bus.get_object('org.freedesktop.Avahi', server.EntryGroupNew()), 'org.freedesktop.Avahi.EntryGroup')
previous = None
while True:
    routes = json.loads(subprocess.check_output(['ip', '-j', 'route', 'get', '224.0.0.251'], text=True))
    addresses = tuple(sorted({r['prefsrc'] for r in routes if 'prefsrc' in r
                              and ipaddress.ip_address(r['prefsrc']).version == 4}))
    if addresses != previous:
        group.Reset()
        for address in addresses:
            group.AddAddress(dbus.Int32(-1), dbus.Int32(0), dbus.UInt32(16), 'fretlab.local', address)
        group.AddService(dbus.Int32(-1), dbus.Int32(-1), dbus.UInt32(0), 'FretLab Studio', '_http._tcp', '', 'fretlab.local', dbus.UInt16(80), dbus.Array([], signature='ay'))
        group.Commit()
        previous = addresses
    time.sleep(15)
