window.SQUID_CONFIG = {
    // مسدودسازی ورود با کامپیوتر و لپ‌تاپ (برای تست روی لپ‌تاپ می‌توانید موقتاً false بگذارید)
    MOBILE_ONLY: true,

    // ۱. اطلاعات اتصال به پروژه Supabase خودتان (از Project Settings -> API بردارید)
    SUPABASE_URL: 'https://ajyhjrbzualbebxfcxxn.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_M3gNowTEQdWaS6RhBUAGeQ_CtblfqS-',

    // ۲. لینک و تصویر پروفایل کانال شما (برای آیکون گوشه صفحه)
    CHANNEL_URL: 'https://eitaa.com/Somood1404',
    CHANNEL_IMAGE: 'assets/images/channel.jpg',

    // لینک آیدی ادمین در ایتا برای ارسال کد جایزه برندگان (آیدی خودتان را جای YOUR_ADMIN_ID بگذارید)
    PRIZE_CLAIM_URL: 'https://eitaa.com/Ma_Taraknaka_Yabnal_Hossain',

    // ۳. تنظیمات و آدرس فایل بازی‌های ۴ روز رویداد
    DAYS: [
        {
            day: 1,
            title: 'چالش اول: رازِ تصویرها',
            timeText: 'کل روز اول',
            file: 'games/day1.html'
        },
        {
            day: 2,
            title: 'چالش دوم: به زودی...',
            timeText: 'کل روز دوم',
            file: 'games/day2.html'
        },
        {
            day: 3,
            title: 'چالش سوم: به زودی...',
            timeText: 'کل روز سوم',
            file: 'games/day3.html'
        },
        {
            day: 4,
            title: 'فینال شب یلدا (جایزه بزرگ)',
            timeText: 'شب یلدا ۲۰ تا ۲۴',
            file: 'games/day4.html'
        }
    ]
};
