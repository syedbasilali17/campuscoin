<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CampusCoin Support</title>
</head>

<body style="margin:0; padding:0; background:#F7F3E9; font-family:Arial, sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 15px;">
    <tr>
        <td align="center">

            <table width="100%" cellpadding="0" cellspacing="0"
                   style="max-width:600px; background:#ffffff; border-radius:16px; overflow:hidden;">

                <tr>
                    <td style="background:#0B2E23; padding:28px; text-align:center;">
                        <h1 style="margin:0; color:#ffffff; font-size:26px;">
                            CampusCoin
                        </h1>

                        <p style="margin:8px 0 0; color:#EADFCC;">
                            Student Financial Support
                        </p>
                    </td>
                </tr>

                <tr>
                    <td style="padding:32px; color:#1E1E1C;">

                        <p style="font-size:16px;">
                            Hi {{ $customerName }},
                        </p>

                        <p style="font-size:15px; line-height:1.7;">
                            Thank you for contacting CampusCoin.
                            Our team has reviewed your message and sent the following response:
                        </p>

                        <div style="
                            margin:25px 0;
                            padding:20px;
                            background:#F7F3E9;
                            border-left:4px solid #C9A96A;
                            border-radius:8px;
                        ">
                            <p style="margin:0; line-height:1.7; white-space:pre-line;">{{ $replyMessage }}</p>
                        </div>

                        <p style="font-size:14px; color:#666;">
                            Regarding:
                            <strong>{{ $originalSubject }}</strong>
                        </p>

                        <p style="font-size:15px; line-height:1.7;">
                            If you need further assistance, you can contact us again through CampusCoin.
                        </p>

                        <p style="margin-top:30px;">
                            Regards,<br>
                            <strong>CampusCoin Support Team</strong>
                        </p>

                    </td>
                </tr>

                <tr>
                    <td style="background:#0B2E23; padding:18px; text-align:center;">
                        <p style="margin:0; color:#EADFCC; font-size:12px;">
                            CampusCoin • Smart Student Finance
                        </p>
                    </td>
                </tr>

            </table>

        </td>
    </tr>
</table>

</body>
</html>