import React, { useState, useEffect, useMemo } from "react"

import { AiOutlineCloseCircle } from "react-icons/ai"
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd"
import Swal from "sweetalert2"
import { ToastContainer, toast, Bounce } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

function PlayerScore({
    player,
    score,
    updateScore,
    setScore,
    totalScore,
    removePlayer,
    accumulated,
}) {
    const handleUpdateScore = (points) => {
        updateScore(player, points)
    }

    const handleAutoComplete = () => {
        const resto = -(totalScore - score)
        setScore(player, resto)
    }

    return (
        <div className="player-score">
            <div className="player-header">
                <div className="player-info">
                    <h3 className="player-name">{player}</h3>
                    <div className="accumulated-badge" title="Puntaje acumulado">{accumulated > 0 ? `+${accumulated}` : accumulated}</div>
                </div>
                <button
                    className="remove-player-button"
                    onClick={() => removePlayer(player)}
                    title="Salida de jugador"
                >
                    $
                </button>
            </div>
            <div className="botonera">
                <button className="decrement-button" onClick={() => handleUpdateScore(-2)}>-2</button>
                <button className="decrement-button" onClick={() => handleUpdateScore(-1)}>-1</button>
                <p className="score" onClick={handleAutoComplete} title="Toca para completar a cero">{score}</p>
                <button className="increment-button" onClick={() => handleUpdateScore(1)}>+1</button>
                <button className="increment-button" onClick={() => handleUpdateScore(2)}>+2</button>
            </div>
        </div>
    )
}

function GameBoard() {
    const [players, setPlayers] = useState([])
    const [playersOrder, setPlayersOrder] = useState([])

    const [playerName, setPlayerName] = useState("")

    const [playerScores, setPlayerScores] = useState({})
    const [rounds, setRounds] = useState([])

    const [roundCount, setRoundCount] = useState(0)
    const [accumulatedOffset, setAccumulatedOffset] = useState({})
    const [cardScale, setCardScale] = useState(1)

    // Estado para controlar si el cursor está sobre el elemento
    const [hover, setHover] = useState(false)

    // Funciones para manejar los eventos de entrada y salida del cursor
    const handleMouseEnter = () => setHover(true)
    const initialPlayerScores = useMemo(() => {
        return players.reduce((scores, player) => {
            scores[player] = 0
            return scores
        }, {})
    }, [players])

    const [editScores, setEditScores] = useState(initialPlayerScores)
    useEffect(() => { setEditScores(initialPlayerScores) }, [players, initialPlayerScores])

    // Cargar los datos guardados en el Local Storage al iniciar el componente
    useEffect(() => {
        const savedPlayers = JSON.parse(localStorage.getItem("players"))
        const savedRounds = JSON.parse(localStorage.getItem("rounds"))
        const savedPlayerScores = JSON.parse(
            localStorage.getItem("playerScores")
        )
        if (savedPlayers) setPlayers(savedPlayers)
        if (savedPlayers) setPlayersOrder(savedPlayers)
        if (savedRounds) setRounds(savedRounds)
        if (savedPlayerScores) setPlayerScores(savedPlayerScores)
        const savedOffset = JSON.parse(localStorage.getItem("accumulatedOffset"))
        if (savedOffset) setAccumulatedOffset(savedOffset)
    }, [])
    useEffect(() => {
        localStorage.setItem("players", JSON.stringify(players))
        localStorage.setItem("rounds", JSON.stringify(rounds))
        localStorage.setItem("playerScores", JSON.stringify(playerScores))
        localStorage.setItem("accumulatedOffset", JSON.stringify(accumulatedOffset))
    }, [players, rounds, playerScores])

    const addPlayer = () => {
        if (playerName.trim() && !players.includes(playerName)) {
            // Agrega el nuevo jugador a la lista de jugadores

            setPlayers([...players, playerName])
            setPlayersOrder([...playersOrder, playerName])
            setAccumulatedOffset(prev => { const u = { ...prev }; delete u[playerName]; return u })
            // Inicializa el puntaje del nuevo jugador en todas las rondas existentes
            const newRounds = rounds.map((round) => ({
                ...round,
                [playerName]: 0, // Asegúrate de que el nuevo jugador tenga un puntaje inicial de 0 en cada ronda
            }))
            setRounds(newRounds)
            // Inicializa el puntaje del nuevo jugador en el estado de puntajes actuales
            setPlayerScores({
                ...playerScores,
                [playerName]: 0,
            })
            // Limpia el nombre del jugador del input
            setPlayerName("")
        }
    }
    const handleResetAll = () => {
        Swal.fire({
            title: "Desea eliminar todas las entradas?",
            text: "Esta accion no se podra deshacer",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Aceptar",
        }).then((result) => {
            if (result.isConfirmed) {
                // Borrar todos los datos del estado y del Local Storage
                setPlayers([])
                setPlayersOrder([])
                setRounds([])
                setPlayerScores({})
            }
        })
    }

    useEffect(() => {
        if (
            players.length === 0 &&
            rounds.length === 0 &&
            Object.keys(playerScores).length === 0
        ) {
            localStorage.removeItem("players")
            localStorage.removeItem("rounds")
            localStorage.removeItem("playerScores")
        }
    }, [players, rounds, playerScores])

    const updateScore = (player, points) => {
        setPlayerScores((prevScores) => ({
            ...prevScores,
            [player]: (prevScores[player] || 0) + points,
        }))
        setEditScores((prevScores) => ({
            ...prevScores,
            [player]: (prevScores[player] || 0) + points,
        }))
    }
    const setScore = (player, value) => {
        setPlayerScores((prevScores) => ({
            ...prevScores,
            [player]: value,
        }))
        setEditScores((prevScores) => ({
            ...prevScores,
            [player]: value,
        }))
    }

    const removePlayer = (player) => {
        const accumulated = totalRow[player] || 0
        const abs = Math.abs(accumulated)
        const esNegativo = accumulated < 0
        const esPositivo = accumulated > 0
        const otherPlayers = playersOrder.filter((p) => p !== player)

        const checkAndOfferExit = () => {
            setRounds(currentRounds => {
                const current = currentRounds.reduce((sum, r) => sum + (r[player] || 0), accumulatedOffset[player] || 0)
                if (current === 0) {
                    Swal.fire({
                        title: `${player} está en cero`,
                        text: "¿Retirar al jugador de la mesa?",
                        icon: "question",
                        showCancelButton: true,
                        confirmButtonText: "Retirar",
                        cancelButtonText: "Quedarse",
                    }).then((res) => {
                        if (!res.isConfirmed) return
                        setAccumulatedOffset(prev => { const u = { ...prev }; delete u[player]; return u })
                        setPlayerScores(prev => { const u = { ...prev }; delete u[player]; return u })
                        setEditScores(prev => { const u = { ...prev }; delete u[player]; return u })
                        setPlayers(prev => prev.filter(p => p !== player))
                        setPlayersOrder(prev => prev.filter(p => p !== player))
                    })
                }
                return currentRounds
            })
            return
        }
        if (accumulated === 0) {
            checkAndOfferExit()
            return
        }

        const selectOpts = otherPlayers.map(p => `<option value="${p}">${p}</option>`).join("")
        const distInputs = otherPlayers.map(p =>
            `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                <label style="font-weight:bold">${p}</label>
                <input id="dist-${p}" type="number" value="0" min="0" class="swal2-input" style="width:90px;margin:0"/>
            </div>`
        ).join("")

        const accionLabel = esNegativo
            ? `<span style="color:#dc3545">DEBE PAGAR <b>${abs}</b> pts</span>`
            : `<span style="color:#28a745">DEBE COBRAR <b>${abs}</b> pts</span>`

        Swal.fire({
            title: `$ ${player}`,
            html: `
                <p style="margin-bottom:12px">${accionLabel}</p>
                <div style="display:flex;flex-direction:column;gap:8px">
                    <button id="btn-uno" class="swal2-confirm swal2-styled" style="background:#3085d6;margin:0">
                        ${esNegativo ? `💸 Pagar ${abs} pts a un jugador` : `💰 Cobrar ${abs} pts de un jugador`}
                    </button>
                    <button id="btn-varios" class="swal2-confirm swal2-styled" style="background:#5a6fd6;margin:0">
                        ${esNegativo ? `💸 Pagar ${abs} pts entre varios` : `💰 Cobrar ${abs} pts de varios`}
                    </button>
                </div>
            `,
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: "Cancelar",
            width: "80%",
            didOpen: () => {
                document.getElementById("btn-uno").addEventListener("click", () => {
                    Swal.close()
                    Swal.fire({
                        title: esNegativo ? `${player} paga ${abs} pts a:` : `${player} cobra ${abs} pts de:`,
                        html: `<select id="sel-player" class="swal2-input">${selectOpts}</select>`,
                        confirmButtonText: "Confirmar",
                        showCancelButton: true,
                        cancelButtonText: "Cancelar",
                        width: "80%",
                        preConfirm: () => document.getElementById("sel-player").value
                    }).then((res) => {
                        if (!res.isConfirmed) return
                        const target = res.value
                        // esNegativo: player paga -> su badge sube (menos negativo), target baja
                        // esPositivo: player cobra -> su badge baja, target sube
                        const delta = esNegativo ? abs : -abs
                        setRounds(prev => [...prev, {
                            ...playersOrder.reduce((a, p) => ({ ...a, [p]: 0 }), {}),
                            [player]: delta,
                            [target]: -delta,
                            _liquidacion: true
                        }])
                        setTimeout(checkAndOfferExit, 300)
                    })
                })

                document.getElementById("btn-varios").addEventListener("click", () => {
                    Swal.close()
                    Swal.fire({
                        title: esNegativo ? `${player} paga ${abs} pts entre:` : `${player} cobra ${abs} pts de:`,
                        html: distInputs,
                        confirmButtonText: "Confirmar",
                        showCancelButton: true,
                        cancelButtonText: "Cancelar",
                        width: "80%",
                        preConfirm: () => {
                            const values = {}
                            let total = 0
                            for (const p of otherPlayers) {
                                const v = Math.abs(parseInt(document.getElementById(`dist-${p}`).value) || 0)
                                values[p] = v
                                total += v
                            }
                            if (total !== abs) {
                                Swal.showValidationMessage(`La suma es ${total}, debe ser ${abs}`)
                                return false
                            }
                            return values
                        }
                    }).then((res) => {
                        if (!res.isConfirmed) return
                        const delta = esNegativo ? abs : -abs
                        const newRound = {
                            ...playersOrder.reduce((a, p) => ({ ...a, [p]: 0 }), {}),
                            [player]: delta,
                            _liquidacion: true
                        }
                        for (const [t, v] of Object.entries(res.value)) {
                            newRound[t] = -v * (esNegativo ? 1 : -1)
                        }
                        setRounds(prev => [...prev, newRound])
                        setTimeout(checkAndOfferExit, 300)
                    })
                })
            }
        })
    }

    const handleReset = () => {
        setPlayerScores(initialPlayerScores)
        setEditScores(initialPlayerScores)
    }

    const handleNextRound = () => {
        const total = Object.values(editScores).reduce((sum, s) => sum + s, 0)
        if (total !== 0) {
            Swal.fire({
                icon: "error",
                title: "La suma no es cero",
                text: `La suma actual es ${total > 0 ? "+" : ""}${total}. Corregí los puntajes antes de anotar.`,
            })
            return
        }
        // Agrega la ronda actual a la lista de rondas
        const updatedRounds = [...rounds, { ...editScores }]

        setRounds(updatedRounds)

        // Reinicia los puntajes para la próxima ronda
        setPlayerScores(initialPlayerScores)
        setRoundCount(roundCount + 1)
        setEditScores(initialPlayerScores)
    }

    const totalRow = rounds.reduce((totals, round) => {
        playersOrder.forEach((player) => {
            if (!totals[player]) totals[player] = 0
            totals[player] += round[player] || 0
        })
        return totals
    }, playersOrder.reduce((acc, p) => ({ ...acc, [p]: accumulatedOffset[p] || 0 }), {}))


    const handleManualAdjust = () => {
        const inputs = playersOrder.map(p =>
            `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <label style="font-weight:bold;margin-right:8px">${p}</label>
                <input id="adj-${p}" type="number" value="0" class="swal2-input" style="width:90px;margin:0"/>
            </div>`
        ).join("")

        Swal.fire({
            title: "Ajuste manual",
            html: inputs,
            width: "80%",
            showCancelButton: true,
            cancelButtonText: "Cancelar",
            confirmButtonText: "Aplicar",
            preConfirm: () => {
                const values = {}
                let total = 0
                for (const p of playersOrder) {
                    const v = parseInt(document.getElementById(`adj-${p}`).value) || 0
                    values[p] = v
                    total += v
                }
                if (total !== 0) {
                    Swal.showValidationMessage(`La suma es ${total > 0 ? "+" : ""}${total}, debe ser cero`)
                    return false
                }
                return values
            }
        }).then((result) => {
            if (result.isConfirmed) {
                setRounds(prev => [...prev, { ...result.value, _ajuste: true }])
            }
        })
    }
    const handleRedo = () => {
        if (deletedRounds.length > 0) {
            const [lastDeletedRound, ...remainingDeletedRounds] = deletedRounds

            // Verifica que lastDeletedRound tenga una propiedad 'index'
            if (typeof lastDeletedRound.index !== "number") {
                console.error(
                    "La ronda eliminada no tiene una propiedad index válida",
                    lastDeletedRound
                )
                return // Salir de la función si no hay un índice válido
            }

            setRounds((prevRounds) => {
                const updatedRounds = [...prevRounds]
                // Inserta la ronda eliminada en la posición correcta usando el índice
                updatedRounds.splice(
                    lastDeletedRound.index,
                    0,
                    lastDeletedRound.round
                )
                return updatedRounds
            })

            // Actualiza el estado de las rondas eliminadas
            setDeletedRounds(remainingDeletedRounds)
        }
    }
    const reversedRounds = [...rounds].reverse()
    // acumulado por fila: para cada ronda, suma desde el inicio hasta ANTES de esa ronda
    const cumulativeByRound = rounds.map((_, i) =>
        rounds.slice(0, i).reduce((totals, round) => {
            playersOrder.forEach(p => { totals[p] = (totals[p] || 0) + (round[p] || 0) })
            return totals
        }, playersOrder.reduce((acc, p) => ({ ...acc, [p]: accumulatedOffset[p] || 0 }), {}))
    )
    const calculateTotalScore = () => {
        return Object.values(playerScores).reduce(
            (total, score) => total + score,
            0
        )
    }
    const onDragEnd = (result) => {
        if (!result.destination) {
            return
        }

        const items = Array.from(players)
        const [reorderedItem] = items.splice(result.source.index, 1)
        items.splice(result.destination.index, 0, reorderedItem)

        setPlayers(items)
    }
    const notify = () => {
        addPlayer()
        toast(`${playerName} se ha sumado a la Chouette`)
    }

    return (
        <>
            <div className="game-board">
                <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="droppable-players">
                        {(provided) => (
                            <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                style={{transform: `scale(${cardScale})`, transformOrigin: 'top center', transition: 'transform 0.2s'}}
                            >
                                {players.map((player, index) => (
                                    <Draggable
                                        key={player}
                                        draggableId={player}
                                        index={index}
                                    >
                                        {(provided) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                            >
                                                <PlayerScore
                                                    player={player}
                                                    score={playerScores[player]}
                                                    updateScore={updateScore}
                                                    setScore={setScore}
                                                    totalScore={calculateTotalScore()}
                                                    removePlayer={removePlayer}
                                                    accumulated={totalRow[player] || 0}
                                                />
                                            </div>
                                        )}
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>
                {players.length > 0 && (
                    <>
                        <div
                            style={{ display: "flex", alignItems: "center", flexFlow: "column wrap" }}
                            className="score-check"
                        >
                            {calculateTotalScore() !== 0 && (
                                <>
                                    <AiOutlineCloseCircle color="red" size={55} title="La suma no es cero" />
                                    <p style={{ justifyContent: "center" }}>LA SUMA NO ES CERO</p>
                                </>
                            )}
                        </div>
                        {calculateTotalScore() === 0 && (
                            <button className="button btn-anotar" onClick={handleNextRound}>✔ Anotar</button>
                        )}
                        <button className="button btn-reset" onClick={handleReset}>↺ Reset</button>
                    </>
                )}

                {rounds.length > 0 && (
                    <>
                    <div style={{display:'flex', gap:'6px', marginTop:'12px', alignItems:'center'}}>
                        <button className="button btn-danger" onClick={() => {
                            Swal.fire({
                                title: "¿Borrar historial?",
                                text: "Se elimina la tabla pero los badges se mantienen",
                                icon: "warning",
                                showCancelButton: true,
                                confirmButtonColor: "#d33",
                                cancelButtonColor: "#3085d6",
                                confirmButtonText: "Borrar",
                                cancelButtonText: "Cancelar",
                            }).then((result) => {
                                if (result.isConfirmed) {
                                    setAccumulatedOffset(totalRow)
                                    setRounds([])
                                }
                            })
                        }}>🗑 Borrar historial</button>
                        <button className="button btn-reset" onClick={() => setCardScale(s => Math.min(s + 0.1, 1.5))} title="Agrandar cards">＋</button>
                        <button className="button btn-reset" onClick={() => setCardScale(s => Math.max(s - 0.1, 0.6))} title="Achicar cards">－</button>
                    </div>
                    <table className="table-container">
                    <thead>
                        <tr className="total-row ">
                            <th style={{width: "2.5rem", minWidth: "2.5rem"}}>Rnd</th>
                            {playersOrder.map((player) => (
                                <th key={player}>{player}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="total-row">
                            <td className="total-column" style={{width: "2.5rem", minWidth: "2.5rem"}}>
                                {Object.values(totalRow).reduce((s, v) => s + v, 0) === 0 && playersOrder.length > 0 ? "✅" : "❌"}
                            </td>
                            {playersOrder.map((player) => (
                                <td key={player}>{totalRow[player] || 0}</td>
                            ))}
                        </tr>
                        {reversedRounds.map((round, index) => {
                            const trueIndex = rounds.length - 1 - index
                            const cumulative = cumulativeByRound[trueIndex]
                            return (
                            <tr key={index} style={round._ajuste ? {fontStyle:'italic', opacity: 0.85} : {}}>
                                <td>{round._ajuste ? "✏️" : round._liquidacion ? "💲" : Object.entries(round).filter(([k]) => !k.startsWith('_')).reduce((s, [, v]) => s + v, 0) === 0 ? "✅" : "❌"}</td>
                                {playersOrder.map((player) => {
                                    const delta = round[player] || 0
                                    const acc = cumulative[player] || 0
                                    return (
                                        <td key={player} style={{whiteSpace:'nowrap'}}>
                                            {acc !== 0 && <span style={{opacity:0.55, marginRight:3}}>{acc > 0 ? `+${acc}` : acc}</span>}
                                            <span style={{fontSize:'0.8em'}}>({delta > 0 ? `+${delta}` : delta})</span>
                                        </td>
                                    )
                                })}

                            </tr>
                            )
                        })}
                    </tbody>
                </table>
                    </>
                )}



                <div className="input-button">
                    <input
                        type="text"
                        value={playerName}
                        onChange={(e) =>
                            setPlayerName(e.target.value.toLocaleUpperCase())
                        }
                        placeholder="Agregar Jugador"
                        className="input-player-name"
                    />
                    <div>
                        <button className="button btn-add" onClick={notify}>✚ Jugador</button>
                        <ToastContainer
                            position="top-center"
                            autoClose={1000}
                            hideProgressBar={false}
                            newestOnTop={false}
                            draggable
                            pauseOnHover
                            theme="light"
                            transition={Bounce}
                        />
                    </div>
                </div>
                {players.length > 0 && (
                    <div className="bottom-actions">
                        <button className="button btn-adjust" onClick={handleManualAdjust}>✏️ Ajuste manual</button>
                        <button className="button btn-danger" onClick={handleResetAll}>🗑 Borrar partida</button>
                    </div>
                )}
            </div>
        </>
    )
}

export default GameBoard
