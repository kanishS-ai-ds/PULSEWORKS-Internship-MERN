import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  Clock3,
  FileText,
  Filter,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { api, getErrorMessage } from './api.js';

const filters = ['All tasks', 'To do', 'Doing', 'Done'];

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function prettyDate(date) {
  if (!date) return 'No due date';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(date));
}

function relativeTime(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const result = await api(endpoint, {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      onAuthenticated(result);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-art">
        <div className="brand brand-light"><span className="brand-icon"><Activity size={18} /></span> PulseWorks</div>
        <div className="art-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR TEAM, IN SYNC</div>
          <h1>Make room<br />for meaningful work.</h1>
          <p>One calm place to organize tasks, share context, and move projects forward.</p>
        </div>
        <div className="art-card">
          <div className="art-card-heading"><span className="mini-avatar">PW</span><span>Weekly focus</span><span className="green-tag">On track</span></div>
          <div className="progress-label"><span>Tasks completed</span><b>8 of 12</b></div>
          <div className="progress-track"><span style={{ width: '67%' }} /></div>
          <div className="art-card-foot"><span>Keep the momentum going</span><ArrowUpRight size={15} /></div>
        </div>
        <div className="art-orb orb-one" /><div className="art-orb orb-two" />
      </div>
      <section className="auth-panel">
        <div className="auth-topline"><span>Workspace for thoughtful teams</span><CircleHelp size={17} /></div>
        <div className="auth-form-wrap">
          <div className="auth-mark"><Activity size={20} /></div>
          <div className="eyebrow">WELCOME TO PULSEWORKS</div>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your workspace'}</h2>
          <p className="muted">{mode === 'login' ? 'Sign in to pick up where you left off.' : 'A few details and you’re ready to get started.'}</p>
          <form onSubmit={submit} className="auth-form">
            {mode === 'register' && <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Morgan" required minLength={2} /></label>}
            <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required /></label>
            <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required minLength={8} /></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create workspace'}<ArrowUpRight size={16} /></button>
          </form>
          <div className="auth-switch">{mode === 'login' ? 'New to PulseWorks?' : 'Already have a workspace?'} <button onClick={() => { setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
        </div>
        <div className="auth-footer"><span>© 2025 PulseWorks</span><span>Built for better work</span></div>
      </section>
    </main>
  );
}

function TaskCard({ task, onOpen, onStatus }) {
  return (
    <article className={`task-card ${task.status === 'Done' ? 'task-card-done' : ''}`} onClick={() => onOpen(task)} tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter') onOpen(task); }}>
      <div className="task-card-top"><span className={`priority-dot priority-${task.priority.toLowerCase()}`} /><span className={`priority-label priority-text-${task.priority.toLowerCase()}`}>{task.priority} priority</span><button className="icon-button card-menu" aria-label="Change task status" onClick={(event) => { event.stopPropagation(); onStatus(task); }}><MoreHorizontal size={18} /></button></div>
      <h3>{task.title}</h3>
      <p className="task-description">{task.description || 'Add a description to share more context with your team.'}</p>
      <div className="task-card-bottom"><span className={`status-pill status-${task.status.toLowerCase().replace(' ', '-')}`}><span />{task.status}</span><span className="due-date"><CalendarDays size={13} />{prettyDate(task.dueDate)}</span></div>
      <div className="task-card-divider" />
      <div className="task-card-owner"><span className="mini-avatar">{initials(task.ownerName || 'You')}</span><span>{task.ownerName || 'You'}</span><button className="open-task" aria-label={`Open ${task.title}`}><ArrowUpRight size={15} /></button></div>
    </article>
  );
}

function TaskModal({ task, onClose, onSave, onDelete, saving }) {
  const [form, setForm] = useState(() => ({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'To do',
    priority: task?.priority || 'Medium',
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '',
    attachments: task?.attachments || [],
  }));
  const [error, setError] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault();
    if (form.title.trim().length < 3) return setError('Task title must be at least 3 characters.');
    try {
      setError('');
      await onSave({ ...form, title: form.title.trim(), dueDate: form.dueDate || null });
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  }

  function addFiles(files) {
    const newFiles = Array.from(files).map((file) => ({
      name: file.name,
      size: file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`,
    }));
    update('attachments', [...form.attachments, ...newFiles].slice(0, 5));
  }

  function askDocuments(event) {
    event.preventDefault();
    if (!question.trim()) return;
    const context = form.description.trim()
      ? `I found useful context in this task: “${form.description.trim()}”`
      : 'There is no task description yet. Add a description or attach a document to give the workspace more context.';
    setAnswer(`${context} This is a demo response; connect an AI/document service to answer from real files.`);
  }

  const summary = form.description.trim()
    ? `${form.title || 'This task'}: ${form.description.trim().split(/[.!?]/)[0]}.`
    : 'Add a task description and the demo assistant will create a short summary here.';

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`task-modal ${task ? 'detail-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-heading">
        <div className="modal-header"><div><div className="eyebrow">{task ? 'TASK DETAILS' : 'YOUR NEXT BIG THING'}</div><h2 id="modal-heading">{task ? 'Task details' : 'Create a task'}</h2></div><button className="icon-button close-button" onClick={onClose} aria-label="Close dialog"><X size={20} /></button></div>
        <div className="modal-body">
          <form className="task-form" onSubmit={submit}>
            <label>Task title<input autoFocus value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="What needs to get done?" maxLength={120} required /></label>
            <label>Description<textarea value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Add a little context for your team…" rows={4} maxLength={2000} /></label>
            <div className="form-row">
              <label>Status<select value={form.status} onChange={(event) => update('status', event.target.value)}><option>To do</option><option>Doing</option><option>Done</option></select></label>
              <label>Priority<select value={form.priority} onChange={(event) => update('priority', event.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label>Due date<input type="date" value={form.dueDate} onChange={(event) => update('dueDate', event.target.value)} /></label>
            </div>
            <section className="attachments-section">
              <div className="section-title"><span>Attachments</span><span className="muted tiny">Up to 5 file names (demo only)</span></div>
              {form.attachments.map((file, index) => <div className="attachment-row" key={`${file.name}-${index}`}><FileText size={15} /><span>{file.name}</span><small>{file.size}</small><button type="button" className="icon-button remove-file" onClick={() => update('attachments', form.attachments.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.name}`}><X size={14} /></button></div>)}
              <label className="drop-zone"><input type="file" multiple onChange={(event) => { addFiles(event.target.files); event.target.value = ''; }} /><span className="upload-icon"><Plus size={16} /></span><span><b>Choose files</b> or drop them here</span><small>PDF, PNG or JPG · names only, up to 5</small></label>
            </section>
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="modal-actions">{task && <button className="button button-quiet button-danger" type="button" onClick={() => onDelete(task)}><Trash2 size={15} /> Delete</button>}<span className="action-spacer" /><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}<Check size={16} /></button></div>
          </form>
          {task && <aside className="assistant-column">
            <section className="assistant-card"><div className="assistant-heading"><span className="assistant-icon"><Sparkles size={16} /></span><div><b>AI summary</b><small>Workspace assistant · demo</small></div></div><p>{summary}</p><span className="demo-caption">Example output · not connected to an AI service</span></section>
            <section className="assistant-card ask-card"><div className="assistant-heading"><span className="assistant-icon assistant-icon-blue"><BookOpen size={16} /></span><div><b>Ask your documents</b><small>Get context from this task</small></div></div><form className="ask-form" onSubmit={askDocuments}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question…" aria-label="Ask your documents" /><button className="button button-primary" type="submit" aria-label="Ask"><ArrowUpRight size={16} /></button></form>{answer && <p className="assistant-answer">{answer}</p>}<span className="demo-caption">Demo helper · uses the task description only</span></section>
            <div className="task-meta"><span><Clock3 size={14} /> Created {prettyDate(task.createdAt)}</span><span><Activity size={14} /> Updated {prettyDate(task.updatedAt)}</span></div>
          </aside>}
        </div>
      </section>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('pulseworks-token'));
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [busy, setBusy] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All tasks');
  const [activeNav, setActiveNav] = useState('Tasks');
  const [search, setSearch] = useState('');
  const [modalTask, setModalTask] = useState(undefined);
  const [notice, setNotice] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const loadWorkspace = useCallback(async (authToken) => {
    setLoading(true);
    try {
      const [me, taskResult, activityResult] = await Promise.all([
        api('/auth/me', { token: authToken }),
        api('/tasks', { token: authToken }),
        api('/activity', { token: authToken }),
      ]);
      setUser(me.user);
      setTasks(taskResult.tasks);
      setActivities(activityResult.activities);
    } catch (error) {
      if (error.message.includes('log in') || error.message.includes('expired') || error.message.includes('not found')) {
        localStorage.removeItem('pulseworks-token');
        setToken(null);
        setUser(null);
      } else {
        setNotice(error.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) loadWorkspace(token);
  }, [token, loadWorkspace]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  function handleAuthenticated(result) {
    localStorage.setItem('pulseworks-token', result.token);
    setToken(result.token);
    setUser(result.user);
  }

  function logout() {
    localStorage.removeItem('pulseworks-token');
    setToken(null);
    setUser(null);
    setTasks([]);
    setActivities([]);
  }

  async function saveTask(values) {
    setBusy(true);
    try {
      if (modalTask) {
        const { task } = await api(`/tasks/${modalTask._id}`, { token, method: 'PATCH', body: JSON.stringify(values) });
        setTasks((current) => current.map((item) => item._id === task._id ? task : item));
        setModalTask(task);
        setNotice('Your task was updated.');
      } else {
        const { task } = await api('/tasks', { token, method: 'POST', body: JSON.stringify(values) });
        setTasks((current) => [task, ...current]);
        setNotice('Your task was created.');
        setModalTask(undefined);
      }
      const { activities: latest } = await api('/activity', { token });
      setActivities(latest);
    } catch (error) {
      throw error;
    } finally {
      setBusy(false);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    try {
      await api(`/tasks/${task._id}`, { token, method: 'DELETE' });
      setTasks((current) => current.filter((item) => item._id !== task._id));
      setModalTask(undefined);
      setNotice('Task deleted.');
    } catch (error) {
      setNotice(getErrorMessage(error));
    }
  }

  async function updateStatus(task) {
    const nextStatus = task.status === 'To do' ? 'Doing' : task.status === 'Doing' ? 'Done' : 'To do';
    try {
      const { task: updated } = await api(`/tasks/${task._id}`, { token, method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
      setTasks((current) => current.map((item) => item._id === updated._id ? updated : item));
      setActivities((await api('/activity', { token })).activities);
      setNotice(`Moved to ${nextStatus}.`);
    } catch (error) {
      setNotice(getErrorMessage(error));
    }
  }

  async function addSampleTasks() {
    try {
      const { tasks: samples } = await api('/tasks/demo-seed', { token, method: 'POST' });
      setTasks(samples);
      setActivities((await api('/activity', { token })).activities);
      setNotice('Six sample tasks added. Explore the dashboard!');
    } catch (error) {
      setNotice(getErrorMessage(error));
    }
  }

  const counts = useMemo(() => ({
    total: tasks.length,
    todo: tasks.filter((task) => task.status === 'To do').length,
    doing: tasks.filter((task) => task.status === 'Doing').length,
    done: tasks.filter((task) => task.status === 'Done').length,
  }), [tasks]);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesStatus = activeFilter === 'All tasks' || task.status === activeFilter;
    const term = search.trim().toLowerCase();
    return matchesStatus && (!term || `${task.title} ${task.description}`.toLowerCase().includes(term));
  }), [tasks, activeFilter, search]);

  if (loading) return <div className="loading-screen"><div className="loading-mark"><Activity size={22} /></div><span>Loading your workspace…</span></div>;
  if (!token || !user) return <AuthScreen onAuthenticated={handleAuthenticated} />;

  const navigation = [
    { label: 'Tasks', icon: ListTodo },
    { label: 'Analytics', icon: LayoutDashboard },
    { label: 'Settings', icon: Settings },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><span className="brand-icon"><Activity size={18} /></span><span>PulseWorks</span><span className="brand-beta">WORKSPACE</span></div>
        <button className="workspace-switch"><span className="workspace-avatar">P</span><span className="workspace-name"><b>Personal workspace</b><small>Free plan</small></span><ChevronDown size={16} /></button>
        <div className="nav-section-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${activeNav === label ? 'nav-item-active' : ''}`} onClick={() => { setActiveNav(label); setMobileNavOpen(false); }}><Icon size={17} /><span>{label}</span>{label === 'Tasks' && <span className="nav-count">{counts.total}</span>}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><span className="upgrade-sparkle"><Sparkles size={15} /></span><b>Make work flow</b><p>Bring your whole team into the loop.</p><button onClick={() => setNotice('Workspace upgrades are a demo-only action.')}>Explore plans <ArrowUpRight size={13} /></button></div>
          <button className="profile-button"><span className="profile-avatar">{initials(user.name)}</span><span className="profile-info"><b>{user.name}</b><small>{user.email}</small></span><MoreHorizontal size={18} /></button>
        </div>
      </aside>
      {mobileNavOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><b>{activeNav}</b></div>
          <div className="topbar-actions"><div className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks…" aria-label="Search tasks" /><kbd>⌘ K</kbd></div><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice('You’re all caught up!')}><Bell size={18} /><i /></button><span className="top-avatar">{initials(user.name)}</span><button className="icon-button logout-button" title="Sign out" onClick={logout} aria-label="Sign out"><LogOut size={17} /></button></div>
        </header>
        <div className="page-content">
          {activeNav === 'Tasks' ? <>
            <div className="welcome-row"><div><div className="date-line"><CalendarDays size={14} /> YOUR WORKSPACE <span>·</span> {new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase()}</div><h1>Good morning, {user.name.split(' ')[0]} <span className="wave">✦</span></h1><p className="muted">Here’s a little snapshot of what’s moving today.</p></div><button className="button button-primary create-button" onClick={() => setModalTask(null)}><Plus size={17} /> New task</button></div>
            <section className="overview-grid" aria-label="Task overview">
              <div className="overview-card overview-total"><div className="overview-label">Total tasks <span className="overview-icon"><ListTodo size={16} /></span></div><div className="overview-value">{counts.total}<span className="overview-sub">in your workspace</span></div><div className="overview-foot"><span className="overview-bar"><i style={{ width: `${counts.total ? Math.round((counts.done / counts.total) * 100) : 0}%` }} /></span><span>{counts.total ? Math.round((counts.done / counts.total) * 100) : 0}% complete</span></div></div>
              <div className="overview-card"><div className="overview-label">To do <span className="overview-icon icon-orange"><Target size={16} /></span></div><div className="overview-value">{counts.todo}<span className="overview-sub">waiting to start</span></div><div className="overview-note"><span className="note-dot dot-orange" /> A fresh start</div></div>
              <div className="overview-card"><div className="overview-label">In progress <span className="overview-icon icon-blue"><Activity size={16} /></span></div><div className="overview-value">{counts.doing}<span className="overview-sub">moving forward</span></div><div className="overview-note"><span className="note-dot dot-blue" /> Keep the rhythm</div></div>
              <div className="overview-card"><div className="overview-label">Completed <span className="overview-icon icon-green"><CheckCheck size={16} /></span></div><div className="overview-value">{counts.done}<span className="overview-sub">nicely done</span></div><div className="overview-note"><span className="note-dot dot-green" /> Progress feels good</div></div>
            </section>
            <div className="dashboard-layout">
              <section className="tasks-section">
                <div className="section-heading"><div><h2>Your tasks <span className="task-count">{visibleTasks.length}</span></h2><p>Keep an eye on the things that matter.</p></div><button className="button button-outline filter-button" onClick={() => setActiveFilter(activeFilter === 'All tasks' ? 'To do' : 'All tasks')}><Filter size={15} /> Filter <ChevronDown size={14} /></button></div>
                <div className="filter-tabs" role="tablist" aria-label="Filter tasks">{filters.map((filter) => <button role="tab" aria-selected={activeFilter === filter} key={filter} className={`filter-tab ${activeFilter === filter ? 'filter-tab-active' : ''}`} onClick={() => setActiveFilter(filter)}>{filter}<span>{filter === 'All tasks' ? counts.total : tasks.filter((task) => task.status === filter).length}</span></button>)}</div>
                {visibleTasks.length ? <div className="task-grid">{visibleTasks.map((task) => <TaskCard key={task._id} task={{ ...task, ownerName: user.name }} onOpen={setModalTask} onStatus={updateStatus} />)}</div> : <div className="empty-state"><div className="empty-icon"><ListTodo size={22} /></div><h3>{search ? 'No matching tasks' : activeFilter === 'All tasks' ? 'A clear space to start' : `No ${activeFilter.toLowerCase()} tasks`}</h3><p>{search ? 'Try another search phrase.' : 'Add a task or load a few examples to explore the dashboard.'}</p>{!search && activeFilter === 'All tasks' && <div className="empty-actions"><button className="button button-primary" onClick={() => setModalTask(null)}><Plus size={16} /> Create a task</button><button className="button button-outline" onClick={addSampleTasks}>Load sample tasks</button></div>}</div>}
              </section>
              <aside className="activity-panel">
                <div className="activity-heading"><div><h2>Activity</h2><p>Little things, moving forward.</p></div><button className="icon-button" aria-label="Activity options"><MoreHorizontal size={18} /></button></div>
                <div className="activity-list">{activities.length ? activities.slice(0, 6).map((item) => <div className="activity-item" key={item._id}><span className={`activity-icon activity-${item.kind}`}>{item.kind === 'completed' ? <Check size={14} /> : item.kind === 'created' ? <Plus size={14} /> : <ArrowUpRight size={14} />}</span><div className="activity-copy"><p><b>{user.name.split(' ')[0]}</b> {item.message}</p><small>{relativeTime(item.createdAt)}</small></div></div>) : <div className="activity-empty"><span className="activity-icon"><Activity size={14} /></span><p>Your activity will show up here.</p></div>}</div>
                <div className="focus-card"><span className="focus-icon"><Sparkles size={16} /></span><div><b>A little focus goes a long way</b><p>{counts.doing ? `You have ${counts.doing} task${counts.doing === 1 ? '' : 's'} in progress. Keep your momentum.` : 'Choose one small thing to move forward today.'}</p></div></div>
                <button className="activity-link" onClick={() => setNotice('You’re viewing the latest workspace activity.')}>View all activity <ArrowUpRight size={14} /></button>
              </aside>
            </div>
            <footer className="page-footer"><span>Made for meaningful work</span><span><span className="footer-dot" /> All changes saved</span></footer>
          </> : activeNav === 'Analytics' ? <section className="simple-page"><div className="date-line"><Activity size={14} /> WORKSPACE INSIGHTS</div><h1>Analytics</h1><p className="muted">A simple view of your team’s task progress.</p><div className="analytics-grid"><div className="overview-card"><div className="overview-label">Completion rate</div><div className="overview-value">{counts.total ? Math.round((counts.done / counts.total) * 100) : 0}%</div><div className="overview-note">Tasks marked done</div></div><div className="overview-card"><div className="overview-label">Tasks in motion</div><div className="overview-value">{counts.doing}</div><div className="overview-note">Currently in progress</div></div><div className="overview-card"><div className="overview-label">Total tasks</div><div className="overview-value">{counts.total}</div><div className="overview-note">Across this workspace</div></div></div><div className="simple-panel"><h2>Progress at a glance</h2>{[['To do', counts.todo], ['Doing', counts.doing], ['Done', counts.done]].map(([label, count]) => <div className="analytics-row" key={label}><span>{label}</span><span className="analytics-track"><i className={`analytics-fill fill-${label.toLowerCase().replace(' ', '-')}`} style={{ width: `${counts.total ? (count / counts.total) * 100 : 0}%` }} /></span><b>{count}</b></div>)}</div></section> : <section className="simple-page"><div className="date-line"><Settings size={14} /> WORKSPACE PREFERENCES</div><h1>Settings</h1><p className="muted">Your personal workspace at a glance.</p><div className="simple-panel settings-panel"><div className="settings-person"><span className="profile-avatar large-avatar">{initials(user.name)}</span><div><h2>{user.name}</h2><p>{user.email}</p></div></div><div className="settings-row"><div><b>Workspace name</b><p>This is your personal workspace for now.</p></div><span className="settings-value">Personal workspace</span></div><div className="settings-row"><div><b>Account</b><p>Signed in securely for this session.</p></div><button className="button button-outline" onClick={logout}>Sign out <LogOut size={15} /></button></div><div className="settings-row"><div><b>Demo helpers</b><p>Summary and document Q&amp;A are local examples, not a connected AI service.</p></div><span className="demo-label">DEMO MODE</span></div></div></section>}
        </div>
      </main>
      {modalTask !== undefined && <TaskModal key={modalTask?._id || 'new-task'} task={modalTask} onClose={() => setModalTask(undefined)} onSave={saveTask} onDelete={deleteTask} saving={busy} />}
      {notice && <div className="toast" role="status"><Check size={16} />{notice}<button className="icon-button" aria-label="Dismiss" onClick={() => setNotice('')}><X size={15} /></button></div>}
    </div>
  );
}

export default App;
