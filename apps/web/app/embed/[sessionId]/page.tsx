export default function EmbedPage({
  params,
}: {
  params: { sessionId: string };
}) {
  return (
    <html>
      <body
        style={{
          margin: 0,
          fontFamily: 'system-ui, sans-serif',
          background: '#0f0f23',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <h1 style={{ color: '#6366f1' }}>ImportKit</h1>
          <p>Upload your CSV or Excel file to import data.</p>
          <p>Session ID: {params.sessionId}</p>
          <form
            action={`/api/v1/sessions/${params.sessionId}/upload`}
            method="POST"
            encType="multipart/form-data"
          >
            <input
              type="file"
              name="file"
              accept=".csv,.xlsx,.xls"
              style={{ marginBottom: '1rem' }}
            />
            <br />
            <button
              type="submit"
              style={{
                background: '#6366f1',
                color: 'white',
                padding: '0.75rem 2rem',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
              }}
            >
              Upload File
            </button>
          </form>
        </div>
      </body>
    </html>
  );
}
