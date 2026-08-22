import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabase';
import { 
  Trophy, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Plus, 
  LayoutDashboard, 
  TrendingUp, 
  Settings,
  HelpCircle,
  Zap,
  Target,
  LogOut,
  Camera,
  MessageSquare,
  Lock,
  ChevronRight,
  Eye,
  Search,
  Send,
  UserPlus,
  Map,
  Briefcase
} from 'lucide-react';
import { TRAINING_DATA } from './data/challenges';

// --- SUPABASE INTEGRATION ---

const useDB = () => {
  const [db, setDb] = useState({ users: [], tasks: [], discussions: [] });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      // 1. Fetch Users
      const { data: users, error: uErr } = await supabase.from('users').select('*');
      
      // 2. Fetch Tasks
      const { data: tasks, error: tErr } = await supabase.from('tasks').select('*');
      
      // 3. Fetch Discussions with Replies (The likely failure point)
      const { data: discussions, error: dErr } = await supabase.from('discussions').select(`
        *,
        replies (*)
      `).order('created_at', { ascending: false });

      if (uErr) console.error("❌ Users Load Error:", uErr.message);
      if (tErr) console.error("❌ Tasks Load Error:", tErr.message);
      if (dErr) {
        console.error("❌ Discussions/Replies Load Error:", dErr.message);
        // Fallback: try fetching discussions WITHOUT replies if the join fails
        const { data: simpleDisc } = await supabase.from('discussions').select('*').order('created_at', { ascending: false });
        if (simpleDisc) {
           console.log("✅ Recovered discussions without replies:", simpleDisc.length);
           setDb(prev => ({ ...prev, discussions: simpleDisc }));
        }
      }

      setDb({ 
        users: users || [], 
        tasks: tasks || [], 
        discussions: discussions || (db.discussions.length > 0 ? db.discussions : []) 
      });
      
      console.log("📊 Data Refresh:", { users: (users||[]).length, tasks: (tasks||[]).length, discussions: (discussions||[]).length });

    } catch (err) {
      console.error("🔥 Global Supabase Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Subscribe to changes (Realtime)
    const subscription = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  return [db, setDb, loading, fetchData];
};

// --- COMPONENTS ---

const getRank = (pts = 0) => {
  if (pts >= 20000) return { title: 'LEGENDARY MASTER', color: '#7c3aed', bg: '#f5f3ff' };
  if (pts >= 10000) return { title: 'GRANDMASTER', color: '#db2777', bg: '#fdf2f8' };
  if (pts >= 5000) return { title: 'PRO', color: '#2563eb', bg: '#eff6ff' };
  if (pts >= 1000) return { title: 'ROOKIE', color: '#059669', bg: '#ecfdf5' };
  return { title: 'NOOB', color: '#64748b', bg: '#f8fafc' };
};

const DashboardStat = ({ label, value, icon: Icon, color }) => (
  <div className="card stat-card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <span className="stat-label">{label}</span>
        <div className="stat-value">{value}</div>
      </div>
      <div style={{ background: `${color}15`, color: color, padding: '0.5rem', borderRadius: '10px' }}>
        <Icon size={20} />
      </div>
    </div>
  </div>
);

const CommunityHub = ({ discussions, onAsk, currentUser }) => {
  const [newQuestion, setNewQuestion] = useState('');
  
  return (
    <div className="card">
      <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <MessageSquare size={18} /> Community Q&A
      </h3>
      
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input 
          placeholder="Stuck on something? Ask the team..." 
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          style={{ marginBottom: 0 }}
        />
        <button 
          className="btn btn-primary" 
          onClick={() => { if(newQuestion){ onAsk(newQuestion); setNewQuestion(''); } }}
        >
          <Send size={16} />
        </button>
      </div>

      <div className="discussion-list" style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {discussions.map(d => (
          <div key={d.id} className="discussion-card card" style={{ padding: '1rem', background: '#f8fafc', marginBottom: '1rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{d.author_name || d.author}</div>
            <p style={{ fontSize: '0.9375rem', marginBottom: '0.75rem' }}>{d.text}</p>
            
            {(d.replies || []).map((r, i) => (
              <div key={i} className="reply-box">
                <div style={{ fontWeight: 600, fontSize: '0.75rem', color: 'var(--primary)' }}>{r.author_name || r.author} (Reply)</div>
                <div style={{ fontSize: '0.875rem' }}>{r.text}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const TrainingHub = ({ onAccept, userTasks }) => {
  const [filter, setFilter] = useState('All');
  const cats = ['All', 'Selenium', 'Playwright', 'Appium', 'Cucumber', 'Katalon'];

  // Filter out tasks already accepted by this user
  const acceptedIds = userTasks.map(t => t.challenge_id);
  const availableTasks = TRAINING_DATA.filter(t => !acceptedIds.includes(t.id));

  return (
    <div className="training-hub">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>🏆 Skill Training Hub</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>You have one chance to solve each challenge! Accepted challenges won't show here.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {cats.map(c => (
            <button 
              key={c} 
              className={`btn ${filter === c ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {availableTasks.filter(t => filter === 'All' || t.section === filter).map(task => (
          <div key={task.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className={`badge ${task.diff === 'Hard' ? 'bg-danger' : 'bg-warning'}`} style={{ fontSize: '0.65rem' }}>{task.diff}</span>
                <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.75rem' }}>{task.pts} PTS</span>
              </div>
              <h4 style={{ marginBottom: '0.5rem' }}>{task.title}</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{task.desc}</p>
            </div>
            <button 
              className="btn btn-primary" 
              style={{ marginTop: '1.5rem', width: '100%' }}
              onClick={() => onAccept(task)}
            >
              Accept Challenge
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const ReportModal = ({ engineers, tasks, onClose }) => (
  <div className="modal-overlay" style={{ zIndex: 2000 }}>
    <div className="modal-content" style={{ maxWidth: '1000px', width: '95%', maxHeight: '90vh', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>📊 Performance Master Report</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={() => window.print()}>Print / Save PDF</button>
          <button className="btn btn-primary" onClick={onClose}>Close Report</button>
        </div>
      </div>
      
      <div className="table-wrapper">
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Engineer</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Employee ID</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Total Points</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Tasks Done</th>
              <th style={{ padding: '1rem', borderBottom: '2px solid #e2e8f0' }}>Completed Work Links</th>
            </tr>
          </thead>
          <tbody>
            {engineers.map(u => {
              const uTasks = tasks.filter(t => t.assigned_to === u.id && t.status === 'completed');
              return (
                <tr key={u.id}>
                  <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>{u.id}</td>
                  <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', color: 'var(--primary)', fontWeight: 700 }}>{u.points || 0}</td>
                  <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9' }}>{uTasks.length}</td>
                  <td style={{ padding: '1rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.75rem' }}>
                    {uTasks.map((t, idx) => (
                      <div key={idx} style={{ marginBottom: '0.25rem' }}>
                        🔗 <a href={t.proof} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>{t.title}</a>
                      </div>
                    ))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const DESK_LAYOUT = [
  { id: 'desk1', label: 'Desk 1', x: 40, y: 40, w: 200, h: 60, seats: [
    { id: 's1-1', x: 50, y: 115 }, { id: 's1-2', x: 85, y: 115 }, { id: 's1-3', x: 120, y: 115 }, { id: 's1-4', x: 155, y: 115 }, { id: 's1-5', x: 190, y: 115 }, { id: 's1-6', x: 225, y: 115 }
  ]},
  { id: 'desk2', label: 'Desk 2', x: 40, y: 180, w: 260, h: 70, seats: [
    { id: 's2-1', x: 50, y: 155 }, { id: 's2-2', x: 85, y: 155 }, { id: 's2-3', x: 120, y: 155 }, { id: 's2-4', x: 155, y: 155 }, { id: 's2-5', x: 190, y: 155 }, { id: 's2-6', x: 225, y: 155 }, { id: 's2-7', x: 260, y: 155 }, { id: 's2-8', x: 295, y: 155 },
    { id: 's2-9', x: 50, y: 275 }, { id: 's2-10', x: 85, y: 275 }, { id: 's2-11', x: 120, y: 275 }, { id: 's2-12', x: 155, y: 275 }, { id: 's2-13', x: 190, y: 275 }, { id: 's2-14', x: 225, y: 275 }, { id: 's2-15', x: 260, y: 275 }, { id: 's2-16', x: 295, y: 275 }
  ]},
  { id: 'desk3', label: 'Desk 3', x: 340, y: 120, w: 210, h: 60, seats: [
    { id: 's3-1', x: 350, y: 95 }, { id: 's3-2', x: 395, y: 95 }, { id: 's3-3', x: 440, y: 95 }, { id: 's3-4', x: 485, y: 95 },
    { id: 's3-5', x: 350, y: 205 }, { id: 's3-6', x: 395, y: 205 }, { id: 's3-7', x: 440, y: 205 }, { id: 's3-8', x: 485, y: 205 }, { id: 's3-9', x: 530, y: 205 }
  ]},
  { id: 'desk4', label: 'Desk 4', x: 40, y: 350, w: 220, h: 60, seats: [
    { id: 's4-1', x: 95, y: 325 }, { id: 's4-2', x: 135, y: 325 }, { id: 's4-3', x: 175, y: 325 },
    { id: 's4-4', x: 95, y: 435 }, { id: 's4-5', x: 135, y: 435 }, { id: 's4-6', x: 175, y: 435 }
  ]},
  { id: 'desk5', label: 'Desk 5', x: 340, y: 350, w: 180, h: 60, seats: [
    { id: 's5-1', x: 390, y: 325 }, { id: 's5-2', x: 430, y: 325 },
    { id: 's5-3', x: 360, y: 435 }, { id: 's5-4', x: 400, y: 435 }, { id: 's5-5', x: 440, y: 435 }, { id: 's5-6', x: 480, y: 435 }
  ]},
  { id: 'desk6', label: 'Desk 6', x: 340, y: 520, w: 180, h: 50, seats: [
    { id: 's6-1', x: 430, y: 495 }, { id: 's6-2', x: 470, y: 495 }
  ]},
  { id: 'cabin', label: 'VP CABIN', x: 580, y: 380, w: 120, h: 100, isCabin: true, seats: [] }
];

const SeatMap = ({ users, isAdmin, onAssignSeat, onClose }) => {
  const [selectedSeat, setSelectedSeat] = useState(null);
  const engineers = users.filter(u => u.role === 'user');

  return (
    <div className="modal-overlay" style={{ zIndex: 3000, background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)' }}>
      <div className="modal-content" style={{ maxWidth: '950px', width: '95%', maxHeight: '90vh', background: '#f1f5f9', border: 'none', position: 'relative', overflow: 'hidden', padding: 0, borderRadius: '32px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
        <div style={{ padding: '1.5rem 2.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff' }}>
          <div>
            <h2 style={{ color: '#0f172a', marginBottom: '0.25rem', fontSize: '1.75rem', fontWeight: 900 }}>🏢 Automation Deck Live Mapper</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
               <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>🟢 {engineers.filter(u=>u.seat_id).length} Occupied</span>
               <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>⚪ {DESK_LAYOUT.reduce((acc, d)=>acc+(d.seats?.length||0), 0) - engineers.filter(u=>u.seat_id).length} Vacant</span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', fontSize: '1.2rem' }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '15px', background: '#fff', margin: '15px', borderRadius: '15px', position: 'relative', border: '1px solid #e2e8f0' }}>
          <svg viewBox="0 0 750 600" style={{ width: '100%', maxHeight: '450px', display: 'block' }}>
            <defs>
              <pattern id="floorGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
              </pattern>
              <linearGradient id="deskGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style={{stopColor:'#ffffff', stopOpacity:1}} />
                <stop offset="100%" style={{stopColor:'#f8fafc', stopOpacity:1}} />
              </linearGradient>
            </defs>
            
            <rect width="950" height="780" fill="url(#floorGrid)" rx="12" />

            {DESK_LAYOUT.map(desk => (
              <g key={desk.id}>
                <rect x={desk.x} y={desk.y} width={desk.w} height={desk.h} rx="8" fill="url(#deskGrad)" stroke="#cbd5e1" strokeWidth="2" />
                <text x={desk.x + desk.w/2} y={desk.y + desk.h/2} textAnchor="middle" fontSize="10" fontWeight="900" fill="#94a3b8" letterSpacing="1">{desk.label.toUpperCase()}</text>
                
                {(desk.seats || []).map(seat => {
                  const occupant = users.find(u => u.seat_id === seat.id);
                  const isTop = seat.y < desk.y;
                  return (
                    <motion.g 
                      key={seat.id} 
                      whileHover={{ scale: 1.15 }}
                      style={{ cursor: 'pointer' }} 
                      onClick={() => setSelectedSeat({ ...seat, occupant })}
                    >
                      <title>{occupant ? `👤 Assigned to: ${occupant.name}` : `Click to Assign Engineer`}</title>
                      {/* Chair Design */}
                      <rect x={seat.x-15} y={seat.y-15} width="30" height="30" rx="6" fill={occupant ? "#3b82f6" : "#fff"} stroke="#cbd5e1" strokeWidth="1.5" />
                      <path d={isTop ?`M${seat.x-10} ${seat.y-15} L${seat.x+10} ${seat.y-15}` : `M${seat.x-10} ${seat.y+15} L${seat.x+10} ${seat.y+15}`} stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
                      
                      {occupant && (
                        <g>
                          {/* Person Avatar */}
                          <circle cx={seat.x} cy={seat.y-2} r="6" fill="#fff" />
                          <path d={`M${seat.x-8} ${seat.y+10} Q${seat.x} ${seat.y+2} ${seat.x+8} ${seat.y+10}`} fill="#fff" />
                          <text x={seat.x} y={seat.y+1} textAnchor="middle" fontSize="6" fill="#3b82f6" fontWeight="900" style={{ pointerEvents: 'none' }}>{occupant.name.charAt(0)}</text>
                        </g>
                      )}
                    </motion.g>
                  );
                })}
              </g>
            ))}
          </svg>
        </div>

          <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'center', borderTop: '1px solid #f1f5f9' }}>
             <button className="btn btn-primary" style={{ padding: '0.75rem 2rem', borderRadius: '12px' }} onClick={onClose}>Save & Close Mapper</button>
          </div>

          {selectedSeat && (
            <motion.div 
              initial={{ opacity:0, y: 20 }} animate={{ opacity:1, y:0 }}
              style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', border: '2px solid var(--primary)', minWidth: '250px' }}
            >
              <h3 style={{ marginBottom: '1rem' }}>Seat {selectedSeat.id}</h3>
              {selectedSeat.occupant ? (
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-glow)', margin: '0 auto 0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800 }}>{selectedSeat.occupant.avatar || 'E'}</div>
                  <div style={{ fontWeight: 700 }}>{selectedSeat.occupant.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Current Occupant</div>
                </div>
              ) : (
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>This seat is currently vacant.</p>
              )}

              {isAdmin ? (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {!selectedSeat.occupant && (
                    <select id="occupantSelect" style={{ marginBottom: '0.5rem' }}>
                      <option value="">-- Choose Employee --</option>
                      {engineers.filter(u => !u.seat_id).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  )}
                  <button className="btn btn-primary" onClick={() => {
                    const select = document.getElementById('occupantSelect');
                    if(selectedSeat.occupant) {
                      onAssignSeat(selectedSeat.occupant.id, null);
                    } else if(select.value) {
                      onAssignSeat(select.value, selectedSeat.id);
                    }
                    setSelectedSeat(null);
                  }}>
                    {selectedSeat.occupant ? 'Vacate Seat' : 'Assign Here'}
                  </button>
                  <button className="btn btn-outline" onClick={() => setSelectedSeat(null)}>Cancel</button>
                </div>
              ) : (
                <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => setSelectedSeat(null)}>Dismiss</button>
              )}
            </motion.div>
          )}
      </div>
    </div>
  );
};

const AddEmployeeView = ({ onAdd }) => {
  const [newEmp, setNewEmp] = useState({ id: '', name: '', pass: '', avatar: '' });

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <UserPlus size={24} color="var(--primary)" /> Add New Fresher
      </h2>
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>EMPLOYEE ID (LOGIN ID)</label>
          <input placeholder="e.g. emp001" value={newEmp.id} onChange={e => setNewEmp({...newEmp, id: e.target.value})} />
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>NAME</label>
          <input placeholder="Full Name" value={newEmp.name} onChange={e => setNewEmp({...newEmp, name: e.target.value})} />
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>PASSWORD</label>
          <input type="password" placeholder="Set password" value={newEmp.pass} onChange={e => setNewEmp({...newEmp, pass: e.target.value})} />
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>AVATAR INITIAL</label>
          <input placeholder="e.g. A" maxLength="1" value={newEmp.avatar} onChange={e => setNewEmp({...newEmp, avatar: e.target.value})} />
        </div>
        <button 
          className="btn btn-primary" 
          style={{ padding: '1.25rem' }}
          onClick={() => {
            if(newEmp.id && newEmp.name && newEmp.pass) {
              onAdd(newEmp);
              setNewEmp({ id: '', name: '', pass: '', avatar: '' });
              alert("Employee added successfully!");
            } else {
              alert("Please fill in all fields.");
            }
          }}
        >
          Register Employee
        </button>
      </div>
    </div>
  );
};

const HelpView = ({ role }) => (
  <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
    <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <HelpCircle size={32} color="var(--primary)" /> 
      {role === 'manager' ? 'Admin Management Guide' : 'Engineer Productivity Guide'}
    </h2>
    
    <div style={{ display: 'grid', gap: '2rem' }}>
      {role === 'manager' ? (
        <>
          <section>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>📍 Office Seating (Seat Mapper)</h4>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>Go to <strong>Overview</strong> and click <strong>Office Seat Map</strong>. Select any vacant seat to assign an engineer. Click on an occupied seat to vacate it. Everything saves instantly to the backend.</p>
          </section>
          <section>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>📋 Task Lifecycle</h4>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>Click <strong>Assign Task</strong> to create new work. Once an engineer submits proof, it will appear under <strong>Review Submissions</strong> on your overview. Enter points and click Approve to award them.</p>
          </section>
          <section>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>📊 Reporting & Analytics</h4>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>Use the <strong>View Full Report</strong> button to see a live digital log of all employee activity. You can save this as a PDF or print it for documentation.</p>
          </section>
        </>
      ) : (
        <>
          <section>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>🚀 Managing Your Tasks</h4>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>All your assignments appear under <strong>Overview</strong>. Click <strong>Submit Proof</strong> once you finish a task and paste the link to your work (e.g., GitHub, screenshot) to notify your manager.</p>
          </section>
          <section>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>🏆 Earning Points</h4>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>Earn points by completing tasks and challenges. Visit the <strong>Training Hub</strong> to accept specialized automation challenges. Each accepted challenge moves to your Overview for tracking.</p>
          </section>
          <section>
            <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>💬 Team Collaboration</h4>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>Use <strong>Team Connect</strong> to ask technical questions. Your colleagues can reply to help you out, and achievements are automatically posted here for সবাইকে to see.</p>
          </section>
        </>
      )}

      <div style={{ marginTop: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '2rem' }}>
        <h4 style={{ marginBottom: '1.5rem', fontWeight: 800 }}>🏆 Automation Tester Ranks</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {[
            { t: 'NOOB', p: '0+ PTS', c: '#64748b' },
            { t: 'ROOKIE', p: '1,000+ PTS', c: '#059669' },
            { t: 'PRO', p: '5,000+ PTS', c: '#2563eb' },
            { t: 'GRANDMASTER', p: '10,000+ PTS', c: '#db2777' },
            { t: 'LEGENDARY MASTER', p: '20,000+ PTS', c: '#7c3aed' }
          ].map(r => (
            <div key={r.t} style={{ padding: '1rem', borderRadius: '12px', border: `1px solid ${r.c}33`, background: `${r.c}08` }}>
              <div style={{ color: r.c, fontWeight: 900, fontSize: '0.75rem' }}>{r.t}</div>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{r.p}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const Leaderboard = ({ users, tasks }) => (
  <div className="card">
    <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <Trophy size={18} /> Performance Leaderboard
    </h3>
    <div className="table-wrapper" style={{ maxHeight: '500px', overflowY: 'auto' }}>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Tasks</th>
            <th>Pulse Points</th>
            <th>Progress</th>
          </tr>
        </thead>
        <tbody>
          {(users || []).filter(u => u.role === 'user').sort((a,b) => (b.points || 0) - (a.points || 0)).map(u => {
            const userTasksCount = tasks.filter(t => t.assigned_to === u.id).length;
            return (
              <tr key={u.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                     <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800 }}>{u.avatar || 'E'}</div>
                     <div>
                       <div style={{ fontWeight: 600 }}>{u.name}</div>
                       <div style={{ fontSize: '0.625rem', fontWeight: 900, color: getRank(u.points).color }}>{getRank(u.points).title}</div>
                     </div>
                  </div>
                </td>
                <td>{userTasksCount}</td>
                <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{u.points || 0}</td>
                <td>
                  <div style={{ height: '6px', width: '100px', background: '#e2e8f0', borderRadius: '3px' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, ((u.points || 0)/3000)*100)}%`, background: 'var(--primary)', borderRadius: '3px' }}></div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

// --- MAIN DASHBOARDS ---

const AdminView = ({ users, tasks, onAssign, discussions, onReview, onUpdateUser }) => {
  const [showModal, setShowModal] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const engineers = users.filter(u => u.role === 'user');
  const [newTask, setNewTask] = useState({ title: '', assignedTo: engineers[0]?.id, desc: '' });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="stat-grid">
        <DashboardStat label="Total Engineers" value={Math.max(0, users.length - 1)} icon={Users} color="#4f46e5" />
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#f0f9ff', border: '1px solid #bae6fd' }} onClick={() => setShowReport(true)}>
           <TrendingUp size={20} color="#0369a1" style={{ marginRight: '0.5rem' }} />
           <span style={{ fontWeight: 700, color: '#0369a1' }}>View Full Report</span>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#fdf2f8', border: '1px solid #fbcfe8' }} onClick={() => setShowMap(true)}>
           <Map size={20} color="#be185d" style={{ marginRight: '0.5rem' }} />
           <span style={{ fontWeight: 700, color: '#be185d' }}>Office Seat Map</span>
        </div>
        <div className="card" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed #6366f1', background: 'var(--primary-glow)' }} onClick={() => setShowModal(true)}>
           <span style={{ fontWeight: 800, color: '#6366f1', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Plus size={20} /> Assign Task</span>
        </div>
      </div>

      <div className="community-grid" style={{ gridTemplateColumns: '1fr' }}>
        <Leaderboard users={users} tasks={tasks} />
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Review Submissions</h3>
        <div style={{ display: 'grid', gap: '1rem' }}>
          {tasks.filter(t => t.status === 'submitted').length === 0 && <p className="card">No submissions to review.</p>}
          {tasks.filter(t => t.status === 'submitted').map(t => (
            <div key={t.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid var(--primary)' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{t.title}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>From: {users.find(u => u.id === t.assigned_to)?.name}</div>
                <div style={{ fontSize: '0.875rem', marginTop: '0.5rem', background: '#f1f5f9', padding: '0.5rem', borderRadius: '4px' }}>
                  <strong>Proof:</strong> <a href={t.proof} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)' }}>{t.proof}</a>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="number" 
                  placeholder="Points" 
                  id={`pts-${t.id}`} 
                  style={{ width: '80px', marginBottom: 0, padding: '0.5rem' }} 
                />
                <button 
                  className="btn btn-primary" 
                  style={{ padding: '0.5rem 1rem' }}
                  onClick={() => {
                    const pts = document.getElementById(`pts-${t.id}`).value;
                    if(pts) onReview(t, pts);
                  }}
                >
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: '1.5rem', letterSpacing: '-0.5px' }}>Assign New Task</h2>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>TASK TITLE</label>
              <input placeholder="e.g. Test Checkout Flow" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>ASSIGN TO</label>
              <select value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})}>
                {users.filter(u => u.role === 'user').map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>DESCRIPTION</label>
              <textarea placeholder="Specific instructions for the automation script..." value={newTask.desc} onChange={e => setNewTask({...newTask, desc: e.target.value})} />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button className="btn btn-primary" style={{ flex: 1, padding: '1rem' }} onClick={() => { if(newTask.title) { onAssign({ title: newTask.title, assigned_to: newTask.assignedTo, description: newTask.desc }); setShowModal(false); } }}>Assign Task</button>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showReport && (
        <ReportModal 
          engineers={engineers} 
          tasks={tasks} 
          onClose={() => setShowReport(false)} 
        />
      )}

      {showMap && (
        <SeatMap 
          users={users} 
          isAdmin={true} 
          onAssignSeat={(uid, sid) => onUpdateUser(uid, { seat_id: sid })} 
          onClose={() => setShowMap(false)} 
        />
      )}
    </div>
  );
};

const UserView = ({ user, tasks, discussions, onAsk, onSubmitTask, users, onUpdateUser }) => {
  const myTasks = tasks.filter(t => t.assigned_to === user.id);
  const [showSubmitModal, setShowSubmitModal] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [proof, setProof] = useState('');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="stat-grid">
        <DashboardStat label="Your Points" value={user.points || 0} icon={Zap} color="#4f46e5" />
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#fdf2f8', border: '1px solid #fbcfe8' }} onClick={() => setShowMap(true)}>
           <Map size={20} color="#be185d" style={{ marginRight: '0.5rem' }} />
           <span style={{ fontWeight: 700, color: '#be185d' }}>Office Seat Map</span>
        </div>
        <DashboardStat label="Active Task" value={myTasks.filter(t=>t.status==='pending').length} icon={Target} color="#0ea5e9" />
        <DashboardStat label="Completed" value={myTasks.filter(t=>t.status==='completed').length} icon={CheckCircle} color="#10b981" />
      </div>

      <div className="community-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div>
          <h3 style={{ marginBottom: '1.5rem' }}>Current Assignments</h3>
          {myTasks.length === 0 && <p className="card">No task assigned yet. Ask your manager!</p>}
          {myTasks.map(t => (
            <div key={t.id} className="card" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{t.title}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{t.description}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className={`badge ${t.status === 'completed' ? 'bg-success' : t.status === 'submitted' ? 'bg-info' : 'bg-warning'}`}>
                  {t.status}
                </span>
                {t.status === 'pending' && (
                  <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }} onClick={() => setShowSubmitModal(t)}>Submit Proof</button>
                )}
              </div>
            </div>
          ))}
          <div style={{ marginTop: '2rem' }}>
             <Leaderboard users={[user]} tasks={tasks} />
          </div>
        </div>
      </div>

      {showSubmitModal && (
        <div className="modal-overlay" onClick={() => setShowSubmitModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 style={{ marginBottom: '1rem' }}>Submit Task: {showSubmitModal.title}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Paste a link to your screenshot or proof below.</p>
            <input 
              placeholder="https://imgur.com/your-proof" 
              value={proof} 
              onChange={e => setProof(e.target.value)} 
            />
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { if(proof){ onSubmitTask(showSubmitModal.id, proof); setShowSubmitModal(null); setProof(''); } }}>Submit Task</button>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowSubmitModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showMap && (
        <SeatMap 
          users={users} 
          isAdmin={false} 
          onClose={() => setShowMap(false)} 
        />
      )}
    </div>
  );
};

const ResumeView = () => {
  return (
    <div className="card" style={{ maxWidth: '900px', margin: '0 auto', padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '2.5rem', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.05)', borderRadius: '24px' }}>
      {/* Header section with contact info */}
      <div style={{ borderBottom: '2px solid #f1f5f9', paddingBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#0f172a', letterSpacing: '-1px', marginBottom: '0.25rem' }}>Mahaprasad Behera</h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--primary)', fontWeight: 800 }}>Senior Automation QA Engineer & SDET</p>
        </div>
        <div style={{ display: 'grid', gap: '0.4rem', textAlign: 'right', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>📧 mahaprasad@example.com</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>🔗 github.com/MahaprasadBehera</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>📍 Bhubaneswar, India</div>
        </div>
      </div>

      {/* Profile summary */}
      <div>
        <h3 style={{ borderBottom: '2px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1rem', color: '#0f172a', fontWeight: 800 }}>Professional Summary</h3>
        <p style={{ lineHeight: 1.7, color: '#475569', fontSize: '0.975rem', margin: 0 }}>
          Dedicated and results-driven QA Automation Engineer with over 4 years of experience building scalable test automation frameworks for web, mobile, and API applications. Proficient in designing robust CI/CD pipelines, optimizing test suites, and leading quality engineering teams to accelerate product delivery.
        </p>
      </div>

      {/* Skills Grid */}
      <div>
        <h3 style={{ borderBottom: '2px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1.25rem', color: '#0f172a', fontWeight: 800 }}>Technical Skills</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '1.5rem', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '16px' }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '1rem', fontWeight: 800, fontSize: '1rem' }}>Testing Frameworks</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge bg-success" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #d1fae5' }}>Selenium WebDriver</span>
              <span className="badge bg-success" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #d1fae5' }}>Playwright</span>
              <span className="badge bg-success" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #d1fae5' }}>Appium</span>
              <span className="badge bg-success" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #d1fae5' }}>TestNG / JUnit</span>
              <span className="badge bg-success" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #d1fae5' }}>Cucumber BDD</span>
            </div>
          </div>
          <div className="card" style={{ padding: '1.5rem', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '16px' }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '1rem', fontWeight: 800, fontSize: '1rem' }}>Languages & Tools</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge bg-info" style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #e0f2fe' }}>Java</span>
              <span className="badge bg-info" style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #e0f2fe' }}>JavaScript (ES6+)</span>
              <span className="badge bg-info" style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #e0f2fe' }}>Python</span>
              <span className="badge bg-info" style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #e0f2fe' }}>Git / GitHub</span>
              <span className="badge bg-info" style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #e0f2fe' }}>Postman</span>
            </div>
          </div>
          <div className="card" style={{ padding: '1.5rem', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '16px' }}>
            <h4 style={{ color: 'var(--primary)', marginBottom: '1rem', fontWeight: 800, fontSize: '1rem' }}>Full Stack & DevOps</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge bg-warning" style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fef3c7' }}>React.js</span>
              <span className="badge bg-warning" style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fef3c7' }}>Node.js</span>
              <span className="badge bg-warning" style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fef3c7' }}>Supabase / SQL</span>
              <span className="badge bg-warning" style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fef3c7' }}>Jenkins CI/CD</span>
              <span className="badge bg-warning" style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fef3c7' }}>Docker</span>
            </div>
          </div>
        </div>
      </div>

      {/* Highlighted Project: THIS PROJECT */}
      <div>
        <h3 style={{ borderBottom: '2px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1rem', color: '#0f172a', fontWeight: 800 }}>About This Project</h3>
        <div className="card" style={{ borderLeft: '4px solid var(--primary)', padding: '1.75rem', background: 'var(--primary-glow)', borderRadius: '0 16px 16px 0', borderTop: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
          <h4 style={{ color: '#0f172a', fontWeight: 800, marginBottom: '0.75rem', fontSize: '1.1rem' }}>🚀 Cloud-Connected QA Automation Hub & Leaderboard</h4>
          <p style={{ fontSize: '0.975rem', lineHeight: 1.7, color: '#334155', marginBottom: '1.25rem' }}>
            An interactive gamified dashboard designed for QA engineering teams to learn frameworks, track project tasks, manage workspace layout, and facilitate community collaboration.
          </p>
          <ul style={{ paddingLeft: '1.25rem', margin: 0, fontSize: '0.9375rem', color: '#475569', display: 'grid', gap: '0.65rem' }}>
            <li><strong>Live Leaderboard & Ranks:</strong> Gamifies team performance through active QA challenges (Selenium, Playwright, Appium) with auto-rank upgrades.</li>
            <li><strong>Interactive Seat Mapper:</strong> SVG-based visual mapping system enabling live seat assignments for QA engineers.</li>
            <li><strong>Supabase Integration:</strong> Connected to a PostgreSQL backend utilizing real-time channels for instant UI updates.</li>
            <li><strong>Submission Proof Management:</strong> Provides simple proof upload paths for testers and point-approval flows for managers.</li>
          </ul>
        </div>
      </div>

      {/* Experience */}
      <div>
        <h3 style={{ borderBottom: '2px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1.5rem', color: '#0f172a', fontWeight: 800 }}>Professional Experience</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{ color: '#0f172a', fontSize: '1.05rem' }}>Senior QA Automation Lead</span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 600 }}>2024 - Present</span>
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '0.75rem' }}>Automation Excellence Tech</div>
            <p style={{ fontSize: '0.9375rem', lineHeight: 1.6, color: '#475569', margin: 0 }}>
              Led a team of 4 QA engineers to automate regression suites, reducing regression cycle times by 40%. Designed scalable Page Object Model (POM) frameworks using Playwright and Cucumber.
            </p>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span style={{ color: '#0f172a', fontSize: '1.05rem' }}>Software Development Engineer in Test (SDET)</span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 600 }}>2022 - 2024</span>
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '0.75rem' }}>Global Systems Group</div>
            <p style={{ fontSize: '0.9375rem', lineHeight: 1.6, color: '#475569', margin: 0 }}>
              Built automated API testing suites using REST Assured and Jenkins pipelines. Scaled Selenium automation scripts running in parallel Docker containers to minimize build execution bottlenecks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- AUTH ---

const Login = ({ onLogin, users }) => {
  const [uid, setUid] = useState('');
  const [pass, setPass] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const found = users.find(u => 
      u.id.toLowerCase() === uid.toLowerCase() && 
      String(u.pass) === String(pass)
    );
    if (found) {
      onLogin(found);
    } else {
      alert("❌ Invalid Login Credentials.\n\nPlease check your Employee ID and Password and try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-form-card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/logo.jpg" alt="Automation Hub Logo" style={{ height: '70px', marginBottom: '1rem', objectFit: 'contain' }} />
          <h1 style={{ marginTop: '0.5rem', letterSpacing: '-1px', color: '#0f172a' }}>Automation Testers</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Cloud Connected Automation Hub</p>
        </div>
        <form onSubmit={submit}>
          <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>ID</label>
          <input value={uid} onChange={e => setUid(e.target.value)} />
          <label style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>PASSWORD</label>
          <input type="password" value={pass} onChange={e => setPass(e.target.value)} />
          <button className="btn btn-primary" style={{ width: '100%', padding: '1rem' }}>Enter Dashboard</button>
        </form>
      </div>
    </div>
  );
};

export default function App() {
  const [db, setDb, loading, fetchData] = useDB();
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pulse_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (u) => {
    setUser(u);
    localStorage.setItem('pulse_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('pulse_user');
  };

  const handleAssignTask = async (taskData) => {
    const { error } = await supabase.from('tasks').insert([{ 
      ...taskData, 
      status: 'pending', 
      created_at: new Date() 
    }]);
    if (error) alert("Task error: " + error.message);
  };

  const handleSubmitTask = async (taskId, proofUrl) => {
    const { error } = await supabase
      .from('tasks')
      .update({ status: 'submitted', proof: proofUrl })
      .eq('id', taskId);
    if (error) alert("Submit error: " + error.message);
    fetchData(); // Refresh labels
  };

  const handleUpdateUser = async (uid, data) => {
    const { error } = await supabase.from('users').update(data).eq('id', uid);
    if (error) {
      alert("Update error: " + error.message);
    } else {
      fetchData(); // Trigger global refresh
    }
  };

  const handleReviewTask = async (task, points) => {
    const pts = parseInt(points);
    // 1. Update Task status
    await supabase.from('tasks').update({ status: 'completed', points_awarded: pts }).eq('id', task.id);
    
    // 2. Update User total points
    const targetUser = db.users.find(u => u.id === task.assigned_to);
    const newTotal = (targetUser.points || 0) + pts;
    await supabase.from('users').update({ points: newTotal }).eq('id', task.assigned_to);
    
    // 3. Post to Community Hub
    await supabase.from('discussions').insert([{
      author: 'system',
      author_name: 'Automation Bot 🤖',
      text: `🎉 ACHIEVEMENT: ${targetUser.name} completed "${task.title}" and earned ${pts} points! 🚀`,
    }]);

    console.log("🔥 Achievement unlocked and points awarded!");
  };

  const handleAddEmployee = async (emp) => {
    const { error } = await supabase.from('users').insert([{ 
      ...emp, 
      role: 'user', 
      points: 0, 
      created_at: new Date() 
    }]);
    if (error) alert("Register error: " + error.message);
  };

  const handleAsk = async (text) => {
    const { error } = await supabase.from('discussions').insert([{ 
      author: user.id, 
      author_name: user.name,
      text, 
      created_at: new Date() 
    }]);
    if (error) alert("Q&A error: " + error.message);
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
       <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}><Zap size={48} color="var(--primary)" /></motion.div>
    </div>
  );

  if (!user) return <Login onLogin={handleLogin} users={db.users} />;

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img src="/logo.jpg" alt="Logo" style={{ height: '28px', objectFit: 'contain' }} />
          <span style={{ fontSize: '1.1rem', fontWeight: 900 }}>Testers</span>
        </div>
        
        <nav className="nav-links">
          <div className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}><LayoutDashboard size={18} /> Overview</div>
          <div className={`nav-item ${activeTab === 'training' ? 'active' : ''}`} onClick={() => setActiveTab('training')}><Target size={18} /> Training Hub</div>
          <div className={`nav-item ${activeTab === 'community' ? 'active' : ''}`} onClick={() => setActiveTab('community')}><Users size={18} /> Team Connect</div>
          {user.role === 'user' && <div className={`nav-item ${activeTab === 'resume' ? 'active' : ''}`} onClick={() => setActiveTab('resume')}><Briefcase size={18} /> My Resume</div>}
          {user.role === 'manager' && <div className={`nav-item ${activeTab === 'add_emp' ? 'active' : ''}`} onClick={() => setActiveTab('add_emp')}><UserPlus size={18} /> Add Freshers</div>}
          <div style={{ margin: '1rem 0', borderTop: '1px solid #e2e8f0' }}></div>
          <div className={`nav-item ${activeTab === 'help' ? 'active' : ''}`} onClick={() => setActiveTab('help')}><HelpCircle size={18} /> How to Use</div>
        </nav>

        <div style={{ marginTop: 'auto', padding: '1.25rem', background: '#f8fafc', borderRadius: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{user.avatar || 'U'}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.8125rem' }}>{user.name}</div>
              {user.role === 'user' && <div style={{ fontSize: '0.625rem', fontWeight: 900, color: getRank(user.points).color }}>{getRank(user.points).title}</div>}
              {user.role === 'manager' && <div style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>MANAGER</div>}
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-outline" style={{ width: '100%', marginTop: '1rem', border: 'none', background: 'transparent', padding: '0.25rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="header">
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Welcome, {user.name.split(' ')[0]}</h2>
            <p style={{ color: 'var(--text-secondary)' }}>{user.role === 'manager' ? 'Directing the automation force' : 'Engineering quality at scale'}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
             <button className="btn btn-outline"><Search size={16} /> Search</button>
             <button className="btn btn-primary"><Settings size={16} /></button>
          </div>
        </header>

        {activeTab === 'overview' ? (
          user.role === 'manager' ? (
            <AdminView 
              users={db.users} 
              tasks={db.tasks} 
              onAssign={handleAssignTask} 
              discussions={db.discussions}
              onReview={handleReviewTask}
              onUpdateUser={handleUpdateUser}
            />
          ) : (
            <UserView 
              user={user} 
              tasks={db.tasks} 
              discussions={db.discussions}
              onAsk={handleAsk}
              onSubmitTask={handleSubmitTask}
              users={db.users}
              onUpdateUser={handleUpdateUser}
            />
          )
        ) : activeTab === 'training' ? (
          <TrainingHub 
            userTasks={db.tasks.filter(t => t.assigned_to === user.id)}
            onAccept={(task) => {
              handleAssignTask({ 
                title: task.title, 
                description: task.desc, 
                assigned_to: user.id,
                challenge_id: task.id
              });
              setActiveTab('overview');
              alert(`Challenge Accepted! Go to "Overview" to solve it.`);
          }} />
        ) : activeTab === 'community' ? (
          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <CommunityHub 
              discussions={db.discussions} 
              onAsk={handleAsk} 
              currentUser={user} 
            />
          </div>
        ) : activeTab === 'resume' ? (
          <ResumeView />
        ) : activeTab === 'help' ? (
          <HelpView role={user.role} />
        ) : (
          <AddEmployeeView onAdd={handleAddEmployee} />
        )}
      </main>
    </div>
  );
}
