from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
import os
import smtplib
from email.message import EmailMessage

router = APIRouter(prefix="/contact", tags=["contact"]) 


class ContactRequest(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str
    send_copy: bool = False


@router.post("/")
async def send_contact_message(req: ContactRequest):
    """Send contact message via SMTP. Requires SMTP config in env vars."""
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USERNAME")
    smtp_pass = os.getenv("SMTP_PASSWORD")
    to_email = os.getenv("CONTACT_TO_EMAIL") or os.getenv("ADMIN_EMAIL")

    if not smtp_host or not smtp_user or not smtp_pass or not to_email:
        raise HTTPException(status_code=500, detail="SMTP or destination email not configured on server")

    try:
        msg = EmailMessage()
        msg["Subject"] = req.subject or "Contact from website"
        msg["From"] = req.email  # Send as user
        msg["To"] = to_email
        # Optionally set Reply-To to user as well
        msg["Reply-To"] = req.email
        if req.send_copy:
            msg["Cc"] = req.email

        body = f"Name: {req.name}\nEmail: {req.email}\n\nMessage:\n{req.message}"
        msg.set_content(body)

        # Build explicit recipient list to ensure SMTP sends to CC too
        recipients = [to_email]
        if req.send_copy and req.email:
            recipients.append(req.email)

        print(f"[contact] Sending email from={smtp_user} to={recipients} subject={msg['Subject']}")

        with smtplib.SMTP(smtp_host, smtp_port, timeout=20) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            # Always use smtp_user as from_addr to avoid spoofing
            server.send_message(msg, from_addr=smtp_user, to_addrs=recipients)

        print(f"[contact] Email sent successfully to {recipients}")
        return {"status": "ok", "message": "Email sent", "recipients": recipients}

    except Exception as e:
        import traceback
        print("[contact] Exception while sending email:")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to send email: {type(e).__name__}: {str(e)}")
