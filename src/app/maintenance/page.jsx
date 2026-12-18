async function getConfig() {
  try {
    const res = await fetch(`http://localhost:3000/api/site-config`, { cache: 'no-store' });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

export default async function MaintenancePage() {
  const cfg = await getConfig();
  console.log('fdsflksdfsdkj');
  console.log(cfg?.message);
  const message = cfg?.message || 'سایت در حال بروزرسانی است. لطفاً بعداً مراجعه کنید.';
  console.log(cfg);
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-xl text-center">
        <h1 className="text-3xl font-bold mb-4 text-[#b47d27]">در حال بروزرسانی</h1>
        <p className="text-gray-700 leading-7">{message}</p>
      </div>
    </div>
  );
}


