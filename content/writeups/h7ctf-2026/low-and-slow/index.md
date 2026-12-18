---
title: "Low and Slow"
date: "2026-10-20T08:54:37Z"
description: "this one is pretty straightforward"
tags: ["ctf", "writeup", "h7ctf-2026"]
categories: ["h7ctf-2026"]
source: "https://github.com/r1sh1-techy/CTF-Writeups/blob/main/H7CTF%202026%20/Low%20and%20Slow/README.md"
---
>this one is pretty straightforward

### Wireshark
![wireshark](https://raw.githubusercontent.com/r1sh1-techy/CTF-Writeups/ed56981c12551ce4219191bee2158594fa64515a/H7CTF%202026%20/Low%20and%20Slow/wireshark.png)

I opened ```capture.pcap``` in Wireshark to inspect the captured traffic.

The capture contained HTTP requests, DNS queries, and TCP connections. Rather than focusing only on HTTP traffic, I decided to inspect the DNS queries for unusual hostnames.

In Wireshark, I used the display filter:
```
dns
```
To show only DNS queries rather than responses, I used:
```
dns.flags.response == 0
```
Most queried domains appeared routine. However, three unique hostnames stood out because they shared an unusual suffix:
```
sync.cdn-telemetry-lab.net
```
The relevant query labels were:
```
00ja3ugvcgpm3doobx
01mi4dmy3dg43tozru
02gi3geoldgb6q
```
Yup, those are definitely base 32 strings.If you notice ,this anomaly repeats itself in the following dns traffic.

### Flag with Cyberchef
![flag](https://raw.githubusercontent.com/r1sh1-techy/CTF-Writeups/ed56981c12551ce4219191bee2158594fa64515a/H7CTF%202026%20/Low%20and%20Slow/flag2.png)
I used CyberChef to decode the strings with the ``From Base32`` operation after removing the prefixes 00,01,02.

Flag found:
```
H7CTF{6787b86cc777f426b9c0}
```


---

[View this writeup on GitHub](https://github.com/r1sh1-techy/CTF-Writeups/blob/main/H7CTF%202026%20/Low%20and%20Slow/README.md)
