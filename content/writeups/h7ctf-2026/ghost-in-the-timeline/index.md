---
title: "Ghost in the Timeline"
date: "2026-10-20T07:49:09Z"
description: "CTF writeup: Ghost in the Timeline"
tags: ["ctf", "writeup", "h7ctf-2026"]
categories: ["h7ctf-2026"]
source: "https://github.com/r1sh1-techy/CTF-Writeups/blob/main/H7CTF%202026%20/Ghost%20in%20the%20Timeline/README.md"
---
### Procedure
![terminal](https://raw.githubusercontent.com/r1sh1-techy/CTF-Writeups/242efebdebb1fd14d5fadbca2976b28bcd4aa247/H7CTF%202026%20/Ghost%20in%20the%20Timeline/terminal.png)

I started by checking the file type:

```

file case_disk.img

```

The output identified an ext4 filesystem. This indicated that the image contained a Linux filesystem and could potentially be examined using filesystem-forensics tools.

Next, I searched for readable strings:
```
strings -a case_disk.img | less
```
Among the interesting entries were:

    q3_designs.zip

    notes.txt

    roadmap.pdf

    auth.log

The ZIP archive was particularly interesting because archives can contain additional files or information that is not immediately visible during a basic inspection.
I searched the raw image for the ZIP local-file signature:
```
grep -oba $'PK\x03\x04' case_disk.img
```
ZIP archives commonly use the byte signature PK\x03\x04 at the beginning of a local file entry.

The relevant archive began at byte offset 1538048.

I extracted the identified ZIP region into a separate file:
```
dd if=case_disk.img \
   of=carved.zip \
   bs=1 \
   skip=1538048 \
   count=3477 \
   status=progress
```
I then checked the extracted archive:
```
file carved.zip
unzip -l carved.zip
```
The archive contained a file named secret.txt.

I extracted the file:
```
unzip carved.zip
```
Then inspected its contents:
```
cat secret.txt
```
### Flag

The file contained an exfiltration manifest and a recovery token.

![flag](https://raw.githubusercontent.com/r1sh1-techy/CTF-Writeups/242efebdebb1fd14d5fadbca2976b28bcd4aa247/H7CTF%202026%20/Ghost%20in%20the%20Timeline/flag.png)

Flag found:
```
H7CTF{e211b7db9d4f5c9f0812}
```


---

[View this writeup on GitHub](https://github.com/r1sh1-techy/CTF-Writeups/blob/main/H7CTF%202026%20/Ghost%20in%20the%20Timeline/README.md)
