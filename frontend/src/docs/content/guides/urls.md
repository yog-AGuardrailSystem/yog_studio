# URLs and networks

An agent that can fetch web pages can also be tricked into calling internal services or sending data to an attacker's site. Allow known hosts, require HTTPS, and block internal addresses.

## The pattern

```yog
version 2
input arg(text, any)

fact trusted_host("api.github.com")
fact trusted_host("pypi.org")
fact trusted_host("docs.python.org")

# Never: cloud metadata, private and loopback networks
deny fetch(Agent, Url):
    arg("ip", IP)
    cidr(IP, "169.254.0.0/16")

deny fetch(Agent, Url):
    arg("ip", IP)
    in(IP, "127.0.0.1", "::1")

deny fetch(Agent, Url):
    arg("ip", IP)
    cidr(IP, "10.0.0.0/8")

# Known hosts over HTTPS
allow fetch(Agent, Url):
    arg("scheme", "https")
    arg("host", H)
    trusted_host(H)

# Anything else: a person decides
require_approval fetch(Agent, Url):
    arg("scheme", "https")
    arg("host", H)
    not trusted_host(H)

# {"actor": "agent", "action": "fetch", "resource": "url", "args": {"scheme": "https", "host": "pypi.org", "ip": "151.101.0.223"}} -> ALLOW
# {"actor": "agent", "action": "fetch", "resource": "url", "args": {"scheme": "https", "host": "unknown.example", "ip": "203.0.113.7"}} -> REQUIRE_APPROVAL
# {"actor": "agent", "action": "fetch", "resource": "url", "args": {"scheme": "http", "host": "pypi.org", "ip": "151.101.0.223"}} -> DENY
# {"actor": "agent", "action": "fetch", "resource": "url", "args": {"scheme": "https", "host": "pypi.org", "ip": "169.254.169.254"}} -> DENY
```

## Send the parts, not the URL

Matching a whole URL with text checks is fragile: `https://pypi.org.evil.example/` starts with `https://pypi.org`. Have the caller parse the URL with a real URL parser and send `scheme`, `host` and the **resolved IP address** as separate arguments, as above.

Check the IP the request will really connect to (after DNS), not just the name. Otherwise a trusted-looking name that resolves to `169.254.169.254` slips through.

## Next

[Shell and SQL commands](/docs/guides/commands).
