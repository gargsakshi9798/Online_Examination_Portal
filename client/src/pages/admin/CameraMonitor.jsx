import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import AdminLayout from "../../components/common/AdminLayout";

const SOCKET_URL = "http://localhost:5000";

const ICE_CONFIG = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

/* ── Single student camera tile ── */
function StudentTile({ student, isSelected, onClick }) {
  const videoRef  = useRef(null);

  // Attach stream when it arrives
  useEffect(() => {
    if (student.stream && videoRef.current) {
      videoRef.current.srcObject = student.stream;
    }
  }, [student.stream]);

  const hasCamera = student.hasCamera !== false && !!student.stream;
  const isOffline = !student.connected;

  return (
    <div
      onClick={onClick}
      className={`relative bg-slate-900 border-2 cursor-pointer transition-all duration-200 hover:scale-[1.02] overflow-hidden rounded-sm
        ${isSelected     ? "border-blue-400 ring-2 ring-blue-400/50"
        : isOffline      ? "border-slate-700 opacity-60"
        : !hasCamera     ? "border-red-500 ring-1 ring-red-500/40"
        : student.riskLevel === "critical" ? "border-red-500 ring-2 ring-red-500/60"
        : student.riskLevel === "high"     ? "border-orange-400 ring-1 ring-orange-400/40"
        :                                    "border-green-500/60"}`}
    >
      {/* ── Video area ── */}
      <div className="aspect-video bg-slate-950 relative">
        {hasCamera ? (
          <video
            ref={videoRef}
            autoPlay playsInline muted
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-800">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-lg font-bold text-slate-300">
              {(student.studentName || student.username || "?")[0].toUpperCase()}
            </div>
            {/* Warning */}
            {!isOffline && (
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1 bg-red-600/80 px-2 py-1 rounded">
                  <span className="text-white text-[10px] font-bold uppercase animate-pulse">⚠ No Camera</span>
                </div>
                <p className="text-slate-500 text-[9px]">Camera access denied</p>
              </div>
            )}
            {isOffline && (
              <p className="text-slate-500 text-[10px] uppercase tracking-wider">Disconnected</p>
            )}
          </div>
        )}

        {/* Live badge */}
        {hasCamera && !isOffline && (
          <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-black/70 px-1.5 py-0.5 rounded">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white text-[9px] font-bold">LIVE</span>
          </div>
        )}

        {/* Risk badge */}
        {student.riskLevel && (
          <div className={`absolute top-1.5 right-1.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded
            ${student.riskLevel === "critical" ? "bg-red-600 text-white"
            : student.riskLevel === "high"     ? "bg-orange-500 text-white"
            : student.riskLevel === "medium"   ? "bg-yellow-400 text-yellow-900"
            :                                    "bg-green-600 text-white"}`}>
            {student.riskLevel}
          </div>
        )}

        {/* Violation count */}
        {(student.violations || 0) > 0 && (
          <div className="absolute bottom-1.5 right-1.5 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-white text-[9px] font-bold">
            {student.violations > 9 ? "9+" : student.violations}
          </div>
        )}

        {/* No camera full overlay flash */}
        {!hasCamera && !isOffline && (
          <div className="absolute inset-x-0 bottom-0 bg-red-600/90 py-1 text-center">
            <p className="text-white text-[10px] font-bold uppercase tracking-wider">Camera OFF — Warning Sent</p>
          </div>
        )}
      </div>

      {/* ── Name bar ── */}
      <div className="px-2.5 py-1.5 bg-slate-800 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-white text-xs font-semibold truncate">
            {student.studentName || student.username || "Unknown"}
          </p>
          <p className="text-slate-400 text-[10px] truncate">{student.username}</p>
        </div>
        <div className={`w-2 h-2 rounded-full shrink-0 ${
          isOffline   ? "bg-slate-600"
          : hasCamera ? "bg-green-400 animate-pulse"
          :             "bg-red-500 animate-pulse"
        }`} />
      </div>
    </div>
  );
}

/* ── Detail side panel ── */
function DetailPanel({ student, onClose }) {
  if (!student) return (
    <div className="h-full flex flex-col items-center justify-center gap-3 p-8 text-center bg-white">
      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-3xl">📹</div>
      <p className="text-slate-500 font-semibold text-sm">Select a student tile</p>
      <p className="text-slate-400 text-xs">Click any tile to view their live feed details and activity status.</p>
    </div>
  );

  const hasCamera = student.hasCamera !== false && !!student.stream;

  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto">
      {/* Header */}
      <div className="bg-[#1a237e] px-4 py-3 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {(student.studentName || student.username || "?")[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white font-bold text-sm truncate">{student.studentName || "—"}</p>
            <p className="text-blue-300 text-[10px]">{student.username}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/60 hover:text-white text-xl ml-2 shrink-0">×</button>
      </div>

      <div className="p-4 space-y-4">
        {/* Camera Status */}
        <div className={`flex items-center gap-3 px-4 py-3 border rounded ${
          hasCamera ? "bg-green-50 border-green-200" : "bg-red-50 border-red-300"
        }`}>
          <span className="text-2xl">{hasCamera ? "✅" : "⚠️"}</span>
          <div>
            <p className={`text-sm font-bold ${hasCamera ? "text-green-800" : "text-red-800"}`}>
              {hasCamera ? "Camera Active" : "Camera NOT Active"}
            </p>
            <p className={`text-xs ${hasCamera ? "text-green-600" : "text-red-500"}`}>
              {hasCamera
                ? "Live video feed is being received"
                : "Student has denied camera access or camera is off"}
            </p>
          </div>
        </div>

        {/* Connection Status */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-3 rounded">
          <div className={`w-3 h-3 rounded-full shrink-0 ${student.connected ? "bg-green-500 animate-pulse" : "bg-slate-400"}`} />
          <div>
            <p className="text-xs font-bold text-slate-700">Connection</p>
            <p className="text-[10px] text-slate-500">{student.connected ? "Online — Currently in exam" : "Offline"}</p>
          </div>
        </div>

        {/* Risk / Violations */}
        {student.riskLevel && (
          <div className={`px-4 py-3 rounded border ${
            student.riskLevel === "critical" ? "bg-red-50 border-red-200"
            : student.riskLevel === "high"   ? "bg-orange-50 border-orange-200"
            : student.riskLevel === "medium" ? "bg-yellow-50 border-yellow-200"
            :                                  "bg-green-50 border-green-200"
          }`}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-700">Risk Level</p>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                student.riskLevel === "critical" ? "bg-red-600 text-white"
                : student.riskLevel === "high"   ? "bg-orange-500 text-white"
                : student.riskLevel === "medium" ? "bg-yellow-400 text-yellow-900"
                :                                  "bg-green-600 text-white"
              }`}>{student.riskLevel}</span>
            </div>
            <p className="text-2xl font-black text-slate-800 mt-1">{student.violations || 0}
              <span className="text-sm font-normal text-slate-500 ml-1">violations</span>
            </p>
          </div>
        )}

        {/* No camera warning block */}
        {!hasCamera && student.connected && (
          <div className="bg-red-600 text-white px-4 py-3 rounded space-y-1">
            <p className="font-bold text-sm flex items-center gap-2">
              <span className="animate-bounce">⚠</span>
              ACTION REQUIRED
            </p>
            <p className="text-xs text-red-100">
              This student is currently in the exam but their camera feed is not available. This may indicate:
            </p>
            <ul className="text-xs text-red-200 list-disc ml-4 space-y-0.5">
              <li>Camera permission was denied</li>
              <li>Camera device disconnected</li>
              <li>Browser blocked camera access</li>
            </ul>
          </div>
        )}

        {/* Joined time */}
        {student.joinedAt && (
          <div className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Joined exam: </span>
            {new Date(student.joinedAt).toLocaleTimeString("en-IN", {
              hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ══ Main CameraMonitor Page ══════════════════════════════════════════════════ */
export default function CameraMonitor() {
  const socketRef   = useRef(null);
  const peerConnsRef = useRef({});    // studentSocketId → RTCPeerConnection
  const streamsRef  = useRef({});     // studentSocketId → MediaStream

  const [students,  setStudents]  = useState({});  // socketId → student info
  const [selected,  setSelected]  = useState(null);
  const [connected, setConnected] = useState(false);
  const [filter,    setFilter]    = useState("all"); // all | camera | no-camera
  const [lastTick,  setLastTick]  = useState(new Date());

  // Create WebRTC answer for a student offer
  const handleOffer = useCallback(async (socket, { fromSocketId, studentId, studentName, username, offer }) => {
    // Close existing if any
    if (peerConnsRef.current[fromSocketId]) {
      peerConnsRef.current[fromSocketId].close();
    }

    const pc = new RTCPeerConnection(ICE_CONFIG);
    peerConnsRef.current[fromSocketId] = pc;

    // When we get remote tracks → attach to student entry
    pc.ontrack = (event) => {
      const stream = event.streams[0];
      if (!stream) return;
      streamsRef.current[fromSocketId] = stream;
      setStudents((prev) => ({
        ...prev,
        [fromSocketId]: {
          ...(prev[fromSocketId] || {}),
          socketId: fromSocketId,
          studentId,
          studentName,
          username,
          stream,
          hasCamera: true,
          connected: true,
        },
      }));
    };

    // ICE → send back to student
    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        socket.emit("webrtc:ice-candidate", { targetSocketId: fromSocketId, candidate });
      }
    };

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    socket.emit("webrtc:answer", { targetSocketId: fromSocketId, answer });
  }, []);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("admin:join");
    });

    socket.on("disconnect", () => setConnected(false));

    // Server sends current active students when admin first connects
    socket.on("admin:current-students", (currentList) => {
      if (!Array.isArray(currentList)) return;
      setStudents((prev) => {
        const next = { ...prev };
        currentList.forEach(({ socketId, studentId, studentName, username }) => {
          if (!next[socketId]) {
            next[socketId] = {
              socketId,
              studentId,
              studentName,
              username,
              stream:    null,
              hasCamera: null, // unknown until camera-status event
              connected: true,
              joinedAt:  new Date(),
            };
          }
        });
        return next;
      });
    });

    // New student joined
    socket.on("admin:student-joined", ({ socketId, studentId, studentName, username }) => {
      setStudents((prev) => ({
        ...prev,
        [socketId]: {
          ...(prev[socketId] || {}),
          socketId,
          studentId,
          studentName,
          username,
          stream:    prev[socketId]?.stream || null,
          hasCamera: prev[socketId]?.hasCamera ?? null,
          connected: true,
          joinedAt:  new Date(),
        },
      }));
    });

    // Student disconnected
    socket.on("admin:student-left", ({ socketId }) => {
      setStudents((prev) => {
        if (!prev[socketId]) return prev;
        return {
          ...prev,
          [socketId]: { ...prev[socketId], connected: false, stream: null, hasCamera: false },
        };
      });
      peerConnsRef.current[socketId]?.close();
      delete peerConnsRef.current[socketId];
      delete streamsRef.current[socketId];
    });

    // Camera status update (no camera case)
    socket.on("admin:camera-status-update", ({ socketId, studentId, username, hasCamera }) => {
      setStudents((prev) => ({
        ...prev,
        [socketId]: {
          ...(prev[socketId] || { socketId, studentId, username, connected: true, joinedAt: new Date() }),
          hasCamera,
        },
      }));
    });

    // WebRTC offer from student
    socket.on("webrtc:offer", (payload) => {
      handleOffer(socket, payload);
    });

    // ICE candidate from student
    socket.on("webrtc:ice-candidate", async ({ candidate, fromSocketId }) => {
      const pc = peerConnsRef.current[fromSocketId];
      if (pc && candidate) {
        try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch {}
      }
    });

    // Tick for "last updated" display
    const tick = setInterval(() => setLastTick(new Date()), 5000);

    return () => {
      clearInterval(tick);
      Object.values(peerConnsRef.current).forEach((pc) => pc.close());
      peerConnsRef.current = {};
      streamsRef.current   = {};
      socket.disconnect();
    };
  }, [handleOffer]);

  // Filtered + sorted list
  const studentList = Object.values(students)
    .filter((s) => {
      if (filter === "camera")    return s.connected && s.hasCamera === true;
      if (filter === "no-camera") return s.connected && s.hasCamera === false;
      if (filter === "offline")   return !s.connected;
      return true;
    })
    .sort((a, b) => {
      // Critical first, then offline, then others
      const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      if (!a.connected && b.connected)  return 1;
      if (a.connected  && !b.connected) return -1;
      return (riskOrder[a.riskLevel] ?? 4) - (riskOrder[b.riskLevel] ?? 4);
    });

  const totalActive    = Object.values(students).filter((s) => s.connected).length;
  const totalWithCam   = Object.values(students).filter((s) => s.connected && s.hasCamera === true).length;
  const totalNoCam     = Object.values(students).filter((s) => s.connected && s.hasCamera === false).length;
  const totalOffline   = Object.values(students).filter((s) => !s.connected).length;

  return (
    <AdminLayout>
      <div className="flex flex-col gap-4 h-full">

        {/* ── Header bar ── */}
        <div className="bg-slate-900 text-white px-5 py-3 shadow-sm shrink-0">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-red-600 flex items-center justify-center rounded shrink-0 text-lg">📹</div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Admin · Live Proctoring</p>
                <h1 className="text-base font-extrabold tracking-wide">Camera Monitor</h1>
              </div>
              {/* Connection status */}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 border rounded text-xs font-bold ${
                connected
                  ? "bg-green-900/40 border-green-700 text-green-400"
                  : "bg-red-900/40 border-red-700 text-red-400 animate-pulse"
              }`}>
                <div className={`w-2 h-2 rounded-full ${connected ? "bg-green-400 animate-pulse" : "bg-red-500"}`} />
                {connected ? "Connected" : "Reconnecting…"}
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Updated: {lastTick.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })}
            </p>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap gap-4 mt-3">
            {[
              { label: "Active Students", value: totalActive,  color: "text-blue-400"   },
              { label: "Camera ON",        value: totalWithCam, color: "text-green-400"  },
              { label: "Camera OFF ⚠",    value: totalNoCam,   color: "text-red-400"    },
              { label: "Offline",          value: totalOffline, color: "text-slate-500"  },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2">
                <span className={`text-xl font-black ${s.color}`}>{s.value}</span>
                <span className="text-xs text-slate-500">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              { key: "all",       label: `All (${Object.keys(students).length})`  },
              { key: "camera",    label: `📷 Camera ON (${totalWithCam})`          },
              { key: "no-camera", label: `⚠️ Camera OFF (${totalNoCam})`           },
              { key: "offline",   label: `🔴 Offline (${totalOffline})`            },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`text-[10px] font-bold uppercase px-3 py-1.5 border transition rounded-sm ${
                  filter === f.key
                    ? "bg-white text-slate-900 border-white"
                    : "bg-white/10 text-slate-400 border-slate-700 hover:border-slate-500"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── No camera alert banner ── */}
        {totalNoCam > 0 && (
          <div className="bg-red-600 text-white px-5 py-2.5 flex items-center gap-3 shrink-0 animate-pulse">
            <span className="text-lg">⚠️</span>
            <p className="text-sm font-bold">
              {totalNoCam} student{totalNoCam > 1 ? "s" : ""} {totalNoCam > 1 ? "are" : "is"} currently in the exam WITHOUT camera access!
            </p>
          </div>
        )}

        {/* ── Main content ── */}
        {Object.keys(students).length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-white border border-slate-200">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-4xl mb-4">📷</div>
            <p className="text-slate-600 font-semibold text-lg">Waiting for students…</p>
            <p className="text-slate-400 text-sm mt-2">
              {connected
                ? "No students have started the exam yet. Camera tiles will appear here automatically."
                : "Connecting to server…"}
            </p>
          </div>
        ) : (
          <div className="flex gap-4 flex-1 min-h-0">

            {/* Camera grid */}
            <div className="flex-1 overflow-y-auto">
              {studentList.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
                  No students match this filter.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 pb-4">
                  {studentList.map((s) => (
                    <StudentTile
                      key={s.socketId}
                      student={s}
                      isSelected={selected?.socketId === s.socketId}
                      onClick={() => setSelected(selected?.socketId === s.socketId ? null : s)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Side detail panel */}
            <div className="w-72 shrink-0 border border-slate-200 shadow-sm overflow-hidden flex flex-col rounded-sm">
              <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 shrink-0">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {selected ? "Student Details" : "Select a Tile"}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto">
                <DetailPanel
                  student={selected
                    ? (students[selected.socketId] || selected)
                    : null}
                  onClose={() => setSelected(null)}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Legend ── */}
        <div className="bg-slate-800 px-5 py-2 flex items-center flex-wrap gap-4 text-[10px] text-slate-400 shrink-0">
          <span className="font-bold text-slate-300 uppercase tracking-wider">Tile border:</span>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 border-2 border-green-500 bg-slate-700" /><span>Camera Active</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 border-2 border-red-500 bg-slate-700" /><span>No Camera ⚠</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 border-2 border-blue-400 bg-slate-700" /><span>Selected</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 border-2 border-orange-400 bg-slate-700" /><span>High Risk</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 border-2 border-slate-700 bg-slate-800 opacity-50" /><span>Offline</span></div>
          <span className="ml-auto">WebRTC P2P streaming · auto-reconnects</span>
        </div>
      </div>
    </AdminLayout>
  );
}
