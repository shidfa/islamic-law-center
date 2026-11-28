export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // اگر مسیر API بود، خودت هندل کن
    if (url.pathname.startsWith('/api/')) {
      // کد احراز هویت را اینجا بگذار (اگر هنوز می‌خواهی)
      return new Response('API route', { status: 200 });
    }

    // بقیه درخواست‌ها را به assets بفرست
    return env.ASSETS.fetch(request);
  }
};
