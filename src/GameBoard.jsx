import React, { useState, useEffect, useMemo } from "react"

import { RiDeleteBin6Line } from "react-icons/ri" // Ícono de eliminar (Remix Icon)
import { AiOutlineCheckCircle, AiOutlineCloseCircle } from "react-icons/ai" // Importa los íconos de la librería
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
    const [editIndex, setEditIndex] = useState(null)
    const [deletedRounds, setDeletedRounds] = useState([])
    const [deletedPlayers, setDeletedPlayers] = useState([])
    const [accumulatedOffset, setAccumulatedOffset] = useState({})

    // Estado para controlar si el cursor está sobre el elemento
    const [hover, setHover] = useState(false)

    // Funciones para manejar los eventos de entrada y salida del cursor
    const handleMouseEnter = () => setHover(true)
    const handleMouseLeave = () => setHover(false)
    const hoverClass = hover ? "hover-effect" : ""
    const initialPlayerScores = useMemo(() => {
        return players.reduce((scores, player) => {
            scores[player] = 0
            return scores
        }, {})
    }, [players])

    const [editScores, setEditScores] = useState(initialPlayerScores)
    useEffect(() => {
        setEditScores(initialPlayerScores)
    }, [players, initialPlayerScores])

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

    const applyTransfer = (player, otherPlayers, otherPlayersOrder, values, displayScore, eliminar) => {
        // values siempre tiene positivos; si displayScore < 0 el jugador paga (receptores suman),
        // si displayScore > 0 el jugador cobra (receptores restan)
        const signedValues = Object.fromEntries(
            Object.entries(values).map(([p, v]) => [p, displayScore < 0 ? v : -v])
        )
        if (eliminar) {
            setPlayerScores((prev) => {
                const updated = { ...prev }
                for (const [t, pts] of Object.entries(signedValues)) updated[t] = (updated[t] || 0) + pts
                delete updated[player]
                return updated
            })
            setEditScores((prev) => {
                const updated = { ...prev }
                for (const [t, pts] of Object.entries(signedValues)) updated[t] = (updated[t] || 0) + pts
                delete updated[player]
                return updated
            })
            // Borra la columna del jugador en todas las rondas, sin agregar fila nueva
            setRounds((prev) => prev.map((round) => { const u = { ...round }; delete u[player]; return u }))
            setPlayers(otherPlayers)
            setPlayersOrder(otherPlayersOrder)
        } else {
            setRounds((prev) => {
                const roundEntry = {}
                otherPlayers.forEach(p => { roundEntry[p] = values[p] || 0 })
                roundEntry[player] = -displayScore
                roundEntry._ajuste = true
                return [...prev, roundEntry]
            })
        }
    }

    const removePlayer = (player) => {
        const score = playerScores[player] || 0
        const accumulated = totalRow[player] || 0
        const otherPlayers = players.filter((p) => p !== player)
        const otherPlayersOrder = playersOrder.filter((p) => p !== player)

        if (otherPlayers.length === 0) {
            setPlayerScores((prev) => { const u = { ...prev }; delete u[player]; return u })
            setEditScores((prev) => { const u = { ...prev }; delete u[player]; return u })
            setRounds((prev) => prev.map((round) => { const u = { ...round }; delete u[player]; return u }))
            setPlayers(otherPlayers)
            setPlayersOrder(otherPlayersOrder)
            return
        }

        const displayScore = accumulated !== 0 ? accumulated : score
        const abs = Math.abs(displayScore)
        const esNegativo = displayScore < 0
        const esCero = displayScore === 0

        // Opciones del selector de jugador único (para pagar/cobrar)
        const selectOpts = otherPlayers.map(p => `<option value="${p}">${p}</option>`).join("")

        // Inputs para distribución libre
        const distInputs = otherPlayers.map((p) =>
            `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <label style="font-weight:bold;margin-right:8px">${p}</label>
                <input id="dist-${p}" type="number" value="0" class="swal2-input" style="width:90px;margin:0"/>
            </div>`
        ).join("")

        const signo = (n) => (n > 0 ? `+${n}` : `${n}`)

        const accionLabel = esCero
            ? "Sin saldo pendiente"
            : esNegativo
            ? `<span style="color:#dc3545">DEBE PAGAR <b>${abs}</b> puntos</span>`
            : `<span style="color:#28a745">DEBE COBRAR <b>${abs}</b> puntos</span>`

        // Inputs para pago parcial libre (sin eliminar, sin registro)
        const pagoInputs = otherPlayers.map((p) =>
            `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <label style="font-weight:bold;margin-right:8px">${p}</label>
                <input id="pago-${p}" type="number" value="0" class="swal2-input" style="width:90px;margin:0"/>
            </div>`
        ).join("")

        Swal.fire({
            title: `$ ${player}`,
            html: `
                <p style="margin-bottom:12px">${accionLabel}</p>
                <div style="display:flex;flex-direction:column;gap:8px">
                    ${!esCero ? `
                    <button id="btn-simple" class="swal2-confirm swal2-styled" style="background:#3085d6;margin:0">
                        ${esNegativo ? `💸 Pagar ${abs} pts a un jugador y salir` : `💰 Cobrar ${abs} pts de un jugador y salir`}
                    </button>
                    <button id="btn-multi" class="swal2-confirm swal2-styled" style="background:#5a6fd6;margin:0">
                        ${esNegativo ? `💸 Pagar ${abs} pts entre varios y salir` : `💰 Cobrar ${abs} pts de varios y salir`}
                    </button>
                    ` : ""}
                    <button id="btn-pago-parcial" class="swal2-confirm swal2-styled" style="background:#fd7e14;margin:0">
                        💵 Pagar cantidad libre (sin salir)
                    </button>
                    ${esCero ? `
                    <button id="btn-salir" class="swal2-confirm swal2-styled" style="background:#dc3545;margin:0">
                        🚪 Salir
                    </button>
                    ` : ""}
                </div>
            `,
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: "Cancelar",
            width: "80%",
            didOpen: () => {
                const btnSimple = document.getElementById("btn-simple")
                const btnMulti = document.getElementById("btn-multi")
                const btnPagoParcial = document.getElementById("btn-pago-parcial")
                const btnSalir = document.getElementById("btn-salir")

                if (btnSimple) btnSimple.addEventListener("click", () => {
                    Swal.close()
                    Swal.fire({
                        title: esNegativo ? `${player} paga` : `${player} cobra`,
                        html: `
                            <p>${esNegativo ? "Pagar" : "Cobrar"} <b>${abs}</b> pts ${esNegativo ? "a" : "de"}:</p>
                            <select id="sel-player" class="swal2-input">${selectOpts}</select>
                        `,
                        confirmButtonText: esNegativo ? "Confirmar pago" : "Confirmar cobro",
                        showCancelButton: true,
                        cancelButtonText: "Cancelar",
                        width: "80%",
                        // el que recibe siempre suma abs, el signo lo maneja applyTransfer via displayScore
                        preConfirm: () => ({ [document.getElementById("sel-player").value]: abs })
                    }).then((res) => {
                        if (res.isConfirmed) applyTransfer(player, otherPlayers, otherPlayersOrder, res.value, displayScore, true)
                    })
                })

                if (btnMulti) btnMulti.addEventListener("click", () => {
                    Swal.close()
                    Swal.fire({
                        title: esNegativo ? `${player} paga` : `${player} cobra`,
                        html: `<p>${esNegativo ? "Pagar" : "Cobrar"} <b>${abs}</b> pts entre:</p>${distInputs}`,
                        confirmButtonText: esNegativo ? "Confirmar pago" : "Confirmar cobro",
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
                        if (res.isConfirmed) applyTransfer(player, otherPlayers, otherPlayersOrder, res.value, displayScore, true)
                    })
                })

                if (btnPagoParcial) btnPagoParcial.addEventListener("click", () => {
                    Swal.close()
                    Swal.fire({
                        title: `Pago parcial`,
                        html: `<p style="font-size:0.85rem;color:#888;margin-bottom:8px">Ingresá cuánto pagás a cada jugador</p>${pagoInputs}`,
                        confirmButtonText: "Confirmar pago",
                        showCancelButton: true,
                        cancelButtonText: "Cancelar",
                        width: "80%",
                        preConfirm: () => {
                            const values = {}
                            let total = 0
                            for (const p of otherPlayers) {
                                const v = Math.abs(parseInt(document.getElementById(`pago-${p}`).value) || 0)
                                if (v !== 0) { values[p] = v; total += v }
                            }
                            if (total === 0) {
                                Swal.showValidationMessage("Ingresá al menos un monto")
                                return false
                            }
                            return { values, total }
                        }
                    }).then((res) => {
                        if (!res.isConfirmed) return
                        const { values, total } = res.value
                        // agrega fila en rounds para que el badge se actualice
                        setRounds((prev) => {
                            const entry = { _ajuste: true }
                            entry[player] = total          // el que paga suma (reduce su negativo)
                            for (const [t, pts] of Object.entries(values)) entry[t] = -pts  // el que cobra resta
                            return [...prev, entry]
                        })
                        toast(`💵 Pago parcial registrado`)
                    })
                })

                if (btnSalir) btnSalir.addEventListener("click", () => {
                    Swal.close()
                    applyTransfer(player, otherPlayers, otherPlayersOrder, {}, 0, true)
                })
            }
        })
    }

    const handleReset = () => {
        setPlayerScores(initialPlayerScores)
        setEditIndex(null)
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
        setEditIndex(null)
        setEditScores(initialPlayerScores)
    }

    const totalRow = rounds.reduce((totals, round) => {
        players.forEach((player) => {
            if (!totals[player]) totals[player] = 0
            totals[player] += round[player] || 0
        })
        return totals
    }, players.reduce((acc, p) => ({ ...acc, [p]: accumulatedOffset[p] || 0 }), {}))

    const handleDeleteRound = (indexToDelete) => {
        // Ten en cuenta que estamos trabajando con las rondas invertidas
        const trueIndex = rounds.length - 1 - indexToDelete

        // Captura la ronda que se va a eliminar
        const roundToDelete = rounds[trueIndex]

        // Actualiza el estado para eliminar la ronda
        setRounds((prevRounds) => {
            const updatedRounds = [...prevRounds]
            updatedRounds.splice(trueIndex, 1) // Elimina la ronda en el índice correcto
            return updatedRounds
        })

        // Agrega la ronda eliminada y su índice a la lista de rondas eliminadas
        setDeletedRounds((prevDeletedRounds) => [
            { round: roundToDelete, index: trueIndex }, // Guarda la ronda y su índice
            ...prevDeletedRounds,
        ])

        // Resetea el índice de edición
        setEditIndex(null)
    }

    const handleSaveRound = () => {
        let scoresToSave = { ...editScores }
        const totalScore = Object.values(scoresToSave).reduce(
            (total, score) => total + score,
            0
        )

        if (totalScore !== 0) {
            // Encuentra el último jugador
            const lastPlayer = players[players.length - 1]

            // Ajusta el puntaje del último jugador para que la suma sea cero
            scoresToSave[lastPlayer] = scoresToSave[lastPlayer] - totalScore

            // Muestra un mensaje indicando el ajuste
            alert(
                `El puntaje del último jugador "${lastPlayer}" ha sido ajustado en ${-totalScore} para que la suma sea cero.`
            )
        }

        // Guarda la ronda actualizada en el historial de rondas
        const updatedRounds = [...rounds]
        updatedRounds[editIndex] = scoresToSave
        setRounds(updatedRounds)

        // Reinicia los estados para la próxima edición o ronda
        setEditIndex(null)
        setEditScores(initialPlayerScores)
    }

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
            players.forEach(p => { totals[p] = (totals[p] || 0) + (round[p] || 0) })
            return totals
        }, players.reduce((acc, p) => ({ ...acc, [p]: accumulatedOffset[p] || 0 }), {}))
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
                <h1>Backgammon Chouette</h1>

                <DragDropContext onDragEnd={onDragEnd}>
                    <Droppable droppableId="droppable-players">
                        {(provided) => (
                            <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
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
                    <button className="button btn-danger" style={{marginTop:'12px'}} onClick={() => {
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
                    <table className="table-container">
                    <thead>
                        <tr className="total-row ">
                            <th style={{width: "2.5rem", minWidth: "2.5rem"}}>Rnd</th>
                            {playersOrder.map((player) => (
                                <th key={player}>{player}</th>
                            ))}
                            <th></th>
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
                            <td></td>
                        </tr>
                        {reversedRounds.map((round, index) => {
                            const trueIndex = rounds.length - 1 - index
                            const cumulative = cumulativeByRound[trueIndex]
                            return (
                            <tr key={index} style={round._ajuste ? {fontStyle:'italic', opacity: 0.85} : {}}>
                                <td>{round._ajuste ? "✏️" : playersOrder.reduce((s, p) => s + (round[p] || 0), 0) === 0 ? "✅" : "❌"}</td>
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
                                <td>
                                    <div className="action-buttons">
                                        {editIndex !== index ? (
                                            <button
                                                className="action-button delete-button"
                                                onClick={() => handleDeleteRound(index)}
                                            >
                                                <RiDeleteBin6Line />
                                            </button>
                                        ) : (
                                            <button
                                                className="action-button"
                                                onClick={handleSaveRound}
                                            >
                                                Guardar
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                            )
                        })}
                    </tbody>
                </table>
                    </>
                )}

                {deletedRounds.length > 0 && (
                    <button className="action-button" onClick={handleRedo}>
                        Rehacer
                    </button>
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
