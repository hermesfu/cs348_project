import { useEffect, useRef, useState } from 'react';

const PositionDialog = ({ playerId, username, onClose, onDone }) => {
  const ref = useRef(null);
  const [positions, setPositions] = useState([]);
  const [selected, setSelected] = useState('');

  useEffect(() => {
    ref.current.showModal();

    const loadPositions = async () => {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/get/player/positions`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_id: playerId, username: username }),
      });
      const text = await response.text();
      const list = text ? text.split(',') : [];
      setPositions(list);
      setSelected(list[0]);
    }
    loadPositions();
  }, [])

  const handleConfirm = async () => {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/edit/player`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ player_id: playerId, username: username, position: selected }),
    });
    const result = await response.text();
    if (result !== 'Success') alert('Fail to change position.');
    onDone();
  }

  return (
    <dialog ref={ref} onCancel={onClose}>
      <h3>Change Position</h3>
      <select value={selected} onChange={(e) => setSelected(e.target.value)}>
        {positions.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <div style={{ marginTop: 16, display: 'flex', gap: 8, justifyContent: 'center' }}>
        <button onClick={onClose}>Cancel</button>
        <button onClick={handleConfirm}>Confirm</button>
      </div>
    </dialog>
  )
}

export default PositionDialog;