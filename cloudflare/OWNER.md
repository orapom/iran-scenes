<div dir="rtl">

# کارهای شما برای راه افتادن سایت روی کلادفلر

همه‌اش حدود ده دقیقه است و فقط یک بار. توکن را برای هیچ‌کس نفرستید و در هیچ گفت‌وگویی ننویسید، برای ما هم نه.

**۱. حساب بسازید** (رایگان، بدون کارت): <span dir="ltr">https://dash.cloudflare.com/sign-up</span>

**۲. نام نشانی را انتخاب کنید.** در منوی کنار، صفحهٔ <span dir="ltr">**Workers & Pages**</span> را باز کنید. زیر <span dir="ltr">**Your subdomain**</span> دکمهٔ <span dir="ltr">**Change**</span> را بزنید و نامی بگذارید که نام خودتان یا ایمیلتان در آن نباشد، چون همه آن را می‌بینند. نشانی سایت این می‌شود: <span dir="ltr">`iran-scenes.<نام>.workers.dev`</span>

**۳. شناسهٔ حساب را کپی کنید.** در همان صفحه، بخش <span dir="ltr">**Account Details**</span>، دکمهٔ کپی کنار <span dir="ltr">**Account ID**</span>. بعد این دستور را در ترمینال بزنید و وقتی پرسید، شناسه را بچسبانید و Enter بزنید:

<div dir="ltr">

```sh
gh secret set CLOUDFLARE_ACCOUNT_ID -R orapom/iran-scenes
```

</div>

**۴. توکن بسازید.** این صفحه را باز کنید: <span dir="ltr">https://dash.cloudflare.com/profile/api-tokens</span> و بزنید: <span dir="ltr">**Create Token**</span>، سپس <span dir="ltr">**Create Custom Token**</span> (در ظاهر تازه: <span dir="ltr">**Start from scratch**</span> و <span dir="ltr">**Start with an Account policy**</span>). فقط همین سه دسترسی را بدهید، همه از نوع <span dir="ltr">**Account**</span>:

| دسترسی | اندازه | برای چه |
|---|---|---|
| <span dir="ltr">**Workers Scripts**</span> | <span dir="ltr">**Edit**</span> | فرستادن سایت |
| <span dir="ltr">**Account Settings**</span> | <span dir="ltr">**Read**</span> | شناختن حساب هنگام فرستادن |
| <span dir="ltr">**Account Analytics**</span> | <span dir="ltr">**Read**</span> | خواندن عددهای بازدید |

در <span dir="ltr">**Account Resources**</span> فقط حساب خودتان را انتخاب کنید و توکن را بسازید. کلادفلر آن را فقط یک بار نشان می‌دهد؛ کپی کنید، این دستور را بزنید و وقتی پرسید بچسبانید:

<div dir="ltr">

```sh
gh secret set CLOUDFLARE_API_TOKEN -R orapom/iran-scenes
```

</div>

**۵. تمام شد.** سایت با هر به‌روزرسانی خودش بالا می‌رود. فقط یک تصمیم با شماست: نشانی سایت نام حساب شما را در خود دارد. اگر نمی‌خواهید همه آن را ببینند، در گام ۲ نام دیگری بگذارید و خبر بدهید. اگر همین خوب است، بگویید «همین خوب است» تا آن را در سایت گیت‌هاب هم بگذاریم و بازدیدهای آن‌جا هم سنجیده شود.

سایت فعلی روی گیت‌هاب همان‌طور که هست می‌ماند. هر وقت خواستید کلادفلر را کنار بگذارید، توکن را در همان صفحهٔ بالا پاک کنید.

</div>
