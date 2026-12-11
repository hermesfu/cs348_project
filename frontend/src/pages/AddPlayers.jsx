import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const AddPlayers = () => {
  const [columns, setColumns] = useState([])
  const [playerData, setPlayerData] = useState(null);
  const [teamList, setTeams] = useState(null);
  const [posList, setPos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const sortby = queryParams.get('C') || 'h';
  const order = queryParams.get('S') || 'DESC';
  const filteredTeam = queryParams.get('T') || 'All';
  const filteredPos = queryParams.get('P') || 'DH';
  const curAddress = `${import.meta.env.VITE_WEB_URL}/addplayers`;

    const handleTeamSelect = (e) => {
        const teamSelect = e.target.value;
        const searchParams = new URLSearchParams(location.search);
        searchParams.set('T', teamSelect);
        navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
    }

    const handlePosSelect = (e) => {
        const posSelect = e.target.value;
        const searchParams = new URLSearchParams(location.search);
        searchParams.set('P', posSelect);
        navigate(`${location.pathname}?${searchParams.toString()}`, { replace: true });
    }

    const handleAdd = async (player_id) => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/add/player`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    player_id: player_id,
                    position: filteredPos,
                })
            })
            const result = await response.text()
            if (result === "Success") alert("Player is added to your team.");
            else alert("Fail to add player. Maybe the position is occupied in your roster, or the player is added to another team.");
            setRefresh((n) => n + 1);
        } catch (err) {
            alert(err.message)
        }
    }

  useEffect(() => {
    const fetchData = async () => {
      const requestData = {
          "position": filteredPos,
          "team": filteredTeam,
          "sort_column": sortby,
          "sort_order": order
      }

      try {
        let response = await fetch(`${import.meta.env.VITE_API_URL}/get/positions`, {method: 'GET'});
        let result = await response.text();
        setPos(result.split(','));

        response = await fetch(`${import.meta.env.VITE_API_URL}/get/teams`, {method: 'GET'});
        result = await response.text();
        setTeams(result.split(','));

        response = await fetch(`${import.meta.env.VITE_API_URL}/get/players`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
        });
        result = await response.json();
        setColumns(result.columns);
        setPlayerData(result.data);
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

  return (
    <div>
      <h1>Add Players</h1>
      <p><a href={`roster`}>Back to roster</a></p>
      <label>Position:</label>
      <select onChange={handlePosSelect} defaultValue={filteredPos}>
        {posList.map((posString) => (
            <option key = {posString}>{posString}</option>))}
      </select> 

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
                      if (col === "player_id") return (<th key={col}></th>);
                      else if (col === "name" || col === "position" || col === "professional_team") {
                          return (<th key={col}>{col}</th>);
                      }
                      else {
                          const sValue = (sortby === col && order === 'DESC') ? 'ASC' : 'DESC';
                          return (
                              <th key={col}><a href={`/addplayers?P=${filteredPos}&T=${filteredTeam}&C=${col}&S=${sValue}`}>{col}</a></th>
                          )
                      }
                  })}
              </tr>
            </thead>
            <tbody>
              {playerData.map((player, index) => (
                  <tr key={index}>
                  {columns.map((col) => (
                      col === "player_id"
                      ? <td key={col}><button onClick={() => handleAdd(player[col])}>Add</button></td>
                      : <td key={col}>{player[col]}</td>
                  ))}
                  </tr>
              ))}
            </tbody>
        </table>
      </div>

    </div>
  );
};

export default AddPlayers;