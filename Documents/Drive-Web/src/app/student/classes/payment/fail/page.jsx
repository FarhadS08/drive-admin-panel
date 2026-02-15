export default function StudentPaymentFailPage() {
  return (
    <main className="student-payment-result-page is-fail">
      <div className="student-payment-result-icon-wrap">
        <div className="student-payment-result-icon">×</div>
      </div>
      <p>გადახდა წარუმატებლად დასრულდა!</p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '24px' }}>
        <a
          href="/student/classes/city"
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            background: '#2528bf',
            color: '#fff',
            textDecoration: 'none',
            fontSize: '14px',
          }}
        >
          თავიდან სცადე
        </a>
        <a
          href="/student/home"
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            background: '#eee',
            color: '#333',
            textDecoration: 'none',
            fontSize: '14px',
          }}
        >
          მთავარი გვერდი
        </a>
      </div>
    </main>
  );
}
