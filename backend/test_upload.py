import urllib.request
import urllib.parse
import json
import base64
import sys

pdf_b64 = 'JVBERi0xLjQKJcOkw7zDtsOfCjIgMCBvYmoKPDwvTGVuZ3RoIDMgMCBSL0ZpbHRlci9GbGF0ZURlY29kZT4+CnN0cmVhbQp4nDPQM1Qo5ypUMFAwAAAERAKdCmVuZHN0cmVhbQplbmRvYmoKCjMgMCBvYmoKMjIKZW5kb2JqCgo0IDAgb2JqCjw8L1R5cGUvUGFnZS9NZWRpYUJveFswIDAgNTk1LjI4IDg0MS44OV0vUGFyZW50IDUgMCBSL1Jlc291cmNlczw8L1Byb2NTZXRbL1BERiAvVGV4dCAvSW1hZ2VCIC9JbWFnZUMgL0ltYWdlSV0vRXh0R1N0YXRlPDw+Pi9Gb250PDwvRjEgNiAwIFI+Pj4+L0NvbnRlbnRzIDIgMCBSPj4KZW5kb2JqCgo1IDAgb2JqCjw8L1R5cGUvUGFnZXMvS2lkc1s0IDAgUl0vQ291bnQgMT4+CmVuZG9iagoKMSAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgNSAwIFI+PgplbmRvYmoKCjYgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhL0VuY29kaW5nL1dpbkFuc2lFbmNvZGluZz4+CmVuZG9iagoKeHJlZgowIDcKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMjk2IDAwMDAwIG4gCjAwMDAwMDAwMTYgMDAwMDAgbiAKMDAwMDAwMDEwNSAwMDAwMCBuIAowMDAwMDAwMTI2IDAwMDAwIG4gCjAwMDAwMDAyMzUgMDAwMDAgbiAKMDAwMDAwMDMzNiAwMDAwMCBuIAp0cmFpbGVyCjw8L1NpemUgNy9Sb290IDEgMCBSPj4Kc3RhcnR4cmVmCjQyNQolJUVPRgo='

def test():
    try:
        req = urllib.request.Request('http://localhost:8000/users', data=json.dumps({"name": "Test", "goal": "SW"}).encode('utf-8'), headers={'Content-Type': 'application/json'})
        res = urllib.request.urlopen(req)
        uid = json.loads(res.read().decode())['user_id']
        
        body = b'--bound\r\nContent-Disposition: form-data; name="user_id"\r\n\r\n' + uid.encode() + b'\r\n--bound\r\nContent-Disposition: form-data; name="file"; filename="test.pdf"\r\nContent-Type: application/pdf\r\n\r\n' + base64.b64decode(pdf_b64) + b'\r\n--bound--\r\n'
        
        req2 = urllib.request.Request('http://localhost:8000/upload-resume', data=body, headers={'Content-Type': 'multipart/form-data; boundary=bound'})
        try:
            r2 = urllib.request.urlopen(req2)
            print("Success:", r2.read().decode())
        except urllib.error.HTTPError as e:
            print("HTTP Error:", e.code, e.read().decode())
    except Exception as e:
        print("Error:", e)

test()
