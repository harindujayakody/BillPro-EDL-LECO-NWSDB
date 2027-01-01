// M0 shell: proves the tokens and all four fonts on a real phone. M2 replaces it with Home.
export function App() {
  return (
    <main className="page">
      <h1>BillPro</h1>
      <section className="total" aria-label="Estimated total">
        <p>Estimated total</p>
        <p className="amount num">
          <span className="rs">Rs.</span>0
        </p>
        <p className="hint">
          No readings yet: <span className="num">0 kWh, 0 m³</span>
        </p>
      </section>
      <ul className="taglines">
        <li>Know your bill before it arrives</li>
        <li lang="si">බිල එන්න කලින් දැනගන්න</li>
        <li lang="ta">கட்டணத்தை முன்பே அறியுங்கள்</li>
      </ul>
    </main>
  )
}
