#!/bin/bash

# command to generate certificates, change IP, domains with the needed ones

# then add it to keychain and always trust it

openssl req -x509 -newkey rsa:4096 -sha256 -days 3650 -nodes \
  -keyout key.pem -out cert.pem -subj '/CN=contour.local' \
  -extensions san \
  -config <(echo '[req]'; echo 'distinguished_name=req';
            echo '[san]'; echo 'subjectAltName=DNS:corp-a.contour.local,DNS:corp-b.contour.local,DNS:bank-a.contour.local,DNS:bank-b.contour.local,DNS:bank-c.contour.local,DNS:bank-d.contour.local,DNS:localhost,IP:0.0.0.0,IP:127.0.0.1')
