import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PositionDialog from './PositionDialog'

const Roster = () => {
  const [columns, setColumns] = useState([]);
  const [playerData, setPlayerData] = useState(null);
  const [summaryColumns, setSummaryColumns] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [teamList, setTeams] = useState(null);
  const [leaders, setLeaders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [editingId, setEditingId] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const sortby = queryParams.get('C') || 'h';
  const order = queryParams.get('S') || 'DESC';
  const filteredTeam = queryParams.get('T') || 'All';
  const curAddress = `${import.meta.env.VITE_WEB_URL}/roster`;

    const handleTeamSelect = (e) => {
        const teamSelect = e.target.value;
        const searchParams = new URLSearchParams(location.search);
        searchParams.set('T', teamSelect);
        navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
    }

    const handleDrop = async (player_id) => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/drop/player`, {
                method: 'DELETE',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    player_id: player_id
                })
            });
            const result = await response.text();
            if (result === "Success") alert("Player is dropped from your team.");
            else alert("Fail to drop player.");
            setRefresh((n) => n + 1);
        } catch (err) {
            alert(err.message);
        }
    }

  useEffect(() => {
    const fetchData = async () => {
      const requestData = {
          "team": filteredTeam,
          "sort_column": sortby,
          "sort_order": order
      };

      try {
        let response = await fetch(`${import.meta.env.VITE_API_URL}/get/teams/roster`, {method: 'GET', credentials: 'include'});
        let result = await response.text();
        setTeams(result.split(','));

        response = await fetch(`${import.meta.env.VITE_API_URL}/get/roster`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
        });
        result = await response.json();
        setColumns(result.columns);
        setPlayerData(result.data);

        response = await fetch(`${import.meta.env.VITE_API_URL}/summary/roster`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
        });
        result = await response.json();
        setSummaryColumns(result.columns);
        setSummaryData(result.data);

        response = await fetch(`${import.meta.env.VITE_API_URL}/get/leaders`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
        });
        result = await response.json();
        setLeaders(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [location.search, refresh]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;


  if (playerData.length !== 0) return (
    <div>
      <h1>Roster</h1>
      <p><a href={`addplayers`}>Add players</a></p>
      <label>Team:</label>
      <select onChange={handleTeamSelect} defaultValue={filteredTeam}>
        {teamList.map((teamString) => (
            <option key = {teamString}>{teamString}</option>))}
      </select>  

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <table>
            <thead>
              <tr>
                  {columns.map(col => {
                      if (col === "player_id") return (<th key = {col}></th>);
                      else if (col === "name" || col === "position" || col === "professional_team") {
                          return (<th key={col}>{col}</th>);
                      }
                      else {
                          const sValue = (sortby === col && order === 'DESC') ? 'ASC' : 'DESC';
                          return (
                              <th key={col}><a href={`${curAddress}?T=${filteredTeam}&C=${col}&S=${sValue}`}>{col}</a></th>
                          )
                      }
                  })}
              </tr>
            </thead>
            <tbody>
              {playerData.map((player, index) => (
                  <tr key={index}>
                      {columns.map((col) => (
                          col === "player_id" ? (
                            <td key={col}>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button onClick={() => handleDrop(player[col])}>Drop</button>
                                <button onClick={() => setEditingId(player[col])}>Change Position</button>
                              </div> 
                            </td>
                          ): <td key={col}>{player[col]}</td>
                      ))}
                  </tr>
              ))}

              <tr key="sum" style={{ borderTop: '1px solid #ff0000' }}>
                {columns.map((col) => (
                  summaryColumns.includes(col)
                  ? <td key={col}>{summaryData[0][col]}</td>
                  : <td key={col}></td>
                ))}
              </tr>
            </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Player</th>
              <th>Stat</th>
            </tr>
          </thead>
          <tbody>
            {leaders.map(([category, name, value]) => (
              <tr key={category + name}>
                <td>{category}</td>
                <td>{name}</td>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    {editingId !== null && (
      <PositionDialog
        playerId={editingId}
        onClose={() => setEditingId(null)}
        onDone={() => { setEditingId(null); setRefresh((n) => n + 1) }}
      />
    )}
    </div>
  )

  if (playerData.length === 0) return (
    <div>
      <h1>Roster</h1>
      <p>You don't have any player in your roster, try here to add players: <a href={`addplayers`}>Add players</a></p>
    </div>
  )
};

export default Roster;