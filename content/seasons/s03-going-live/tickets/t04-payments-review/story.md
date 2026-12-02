**From:** Ravi (Tablet App Developer)
**Ticket:** REVIEW-304: Security review of the remote-jobs PR

From Monday the shift leads can send jobs to any Grabby from a tablet. Byte has opened the controller side, `grabby/remote.py`, and Rosa wants a security review before anything moves a real arm.
My app runs on tablets that sit on the bench all day. Anything it sends the controller (access tokens, names, speeds) can be changed by a curious person with a laptop and an afternoon. The controller has to treat all of it as *untrusted*.
Read the PR like an attacker. For every line ask: who can see this, and what happens if someone sends something they shouldn't?
Flag each line that's a real security problem. The masking and the screen line look fine to me. I've been wrong before (ask me about version 1.4).
