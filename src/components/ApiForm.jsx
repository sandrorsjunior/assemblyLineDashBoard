import React, { useState } from 'react';

export default function ApiForm({sendCommand}) {
    const [text, setText] = useState('');
    const [status, setStatus] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [resultado, setResultado] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('Enviando...');

        try {

            setLoading(true);
            setError(null);

            // Substitua pela URL e endpoint corretos da sua API
            const response = await fetch('http://localhost:8000/api/processar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mensagem: text }),
            });

            if (!response.ok) {
                throw new Error(' ❌ Erro na requisição');
            }

            const data = await response.json();

            setResultado(data.output);

            setStatus('✅ Enviado com sucesso!');

            const {
                primeira_peca_id,
                quantidade_primeira_peca,
                segunda_peca_id,
                quantidade_segunda_peca
            } = data.output;

            sendCommand('part_type_Lids', primeira_peca_id)
            sendCommand('part_type_Bases', segunda_peca_id)
            sendCommand('quantite_part_type', quantidade_primeira_peca)

        } catch (err) {
            setError("Desculpe, ocorreu um erro ao enviar a mensagem. Tente novamente.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', margin: '2rem 1rem' }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <h3 style={{ textAlign: 'center' }}>✉️ Enviar Mensagem via API</h3>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Digite algo..."
                        rows="4"
                        style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc', resize: 'vertical' }}
                        required
                    />
                    <button type="submit" className="btn active-state">
                        Enviar
                    </button>
                </form>
                {loading && <p style={{ textAlign: 'center', marginTop: '15px', fontWeight: 'bold' }}>Enviando...</p>}
                {error && <p style={{ textAlign: 'center', marginTop: '15px', fontWeight: 'bold', color: 'red' }}>{error}</p>}
            </div>
        </div>
    );
}