import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Clock, Pill, Users } from 'lucide-react';
import axios from 'axios';

const WEEK = 2;

/* ===================== SUPPLEMENT INPUT ===================== */
const SupplementInputs = React.memo(({ name, value, onChange }) => {
    const inputs = useRef([]);

    const handleChange = (index, e) => {
        const val = e.target.value;

        const newValue = [...value];
        newValue[index] = val;

        onChange(name, newValue);

        // Auto tab forward
        if (val && index < 2) {
            setTimeout(() => {
                inputs.current[index + 1]?.focus();
            }, 0);
        }
    };

    const handleKeyDown = (index, e) => {
        // Move backward on backspace
        if (e.key === 'Backspace' && !value[index] && index > 0) {
            setTimeout(() => {
                inputs.current[index - 1]?.focus();
            }, 0);
        }
    };

    return (
        <div style={{ display: 'flex', gap: '8px' }}>
            {[0, 1, 2].map(idx => (
                <input
                    key={idx}
                    ref={el => inputs.current[idx] = el}
                    type="text"
                    maxLength="1"
                    className="input"
                    style={{ textAlign: 'center', width: '45px' }}
                    value={value[idx] || ''}
                    onChange={(e) => handleChange(idx, e)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    placeholder={['M', 'A', 'N'][idx]}
                />
            ))}
        </div>
    );
});

/* ===================== TIME INPUT 12H ===================== */
const TimeInput12h = ({ value, onChange, disabled }) => {
    const [h, m] = (value || "00:00").split(':');
    let hour = parseInt(h);
    const minute = m || "00";
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;

    const handleChange = (newHour, newMinute, newAmpm) => {
        let h24 = parseInt(newHour);
        if (newAmpm === 'PM' && h24 < 12) h24 += 12;
        if (newAmpm === 'AM' && h24 === 12) h24 = 0;
        const formattedH = h24.toString().padStart(2, '0');
        onChange(`${formattedH}:${newMinute}`);
    };

    return (
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            <select className="input" style={{ width: '60px', marginBottom: 0, padding: '4px' }} value={hour} disabled={disabled} onChange={(e) => handleChange(e.target.value, minute, ampm)}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <span>:</span>
            <select className="input" style={{ width: '60px', marginBottom: 0, padding: '4px' }} value={minute} disabled={disabled} onChange={(e) => handleChange(hour, e.target.value, ampm)}>
                {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0')).map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <select className="input" style={{ width: '65px', marginBottom: 0, padding: '4px' }} value={ampm} disabled={disabled} onChange={(e) => handleChange(hour, minute, e.target.value)}>
                <option value="AM">AM</option>
                <option value="PM">PM</option>
            </select>
        </div>
    );
};

/* ===================== FIELD ROW ===================== */
const FieldRow = React.memo(({ label, prescribedVal, children }) => (
    <div style={{ marginBottom: '16px' }}>
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '4px'
        }}>
            <label style={{ fontWeight: '600', fontSize: '13px', color: '#1A3263' }}>
                {label}
            </label>
            <span style={{
                fontSize: '11px',
                background: 'rgba(250,185,91,0.2)',
                color: '#b07d00',
                padding: '2px 8px',
                borderRadius: '10px',
                fontWeight: '600'
            }}>
                Target: {prescribedVal}
            </span>
        </div>
        {children}
    </div>
));

/* ===================== MAIN COMPONENT ===================== */
const DailyHabitForm = ({ onSuccess }) => {
    const [config, setConfig] = useState(null);
    const [existingEntry, setExistingEntry] = useState(null);
    const [isReadOnly, setIsReadOnly] = useState(false);

    const initialFormData = {
        date: new Date().toISOString().split('T')[0],
        routine: {
            wakeupTime: '05:00',
            miracleMorning: 'NP',
            screenOffDuration: 0,
            bedTime: '22:00',
            readingTime: 0
        },
        supplements: {
            protein: ['', '', ''],
            dailyPlus: ['', '', ''],
            omega3: ['', '', ''],
            cfv: ['', '', ''],
            fiber: ['', '', ''],
            amalaki: ['', '', ''],
            preProbiotics: ['', '', ''],
            vitB: ['', '', ''],
            milkThistle: ['', '', '']
        },
        health: { waterIntake: 0 },
        peopleSkills: {
            giftAudio: 'NC',
            listening: 0,
            appreciation: 0,
            negativeCount: 0
        }
    };

    const [formData, setFormData] = useState(initialFormData);

    /* ===================== FETCH CONFIG ===================== */
    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/config/week/${WEEK}`);
                setConfig(res.data?.config || null);
            } catch (err) {
                console.error('Config load error', err);
            }
        };
        fetchConfig();
    }, []);

    const [comments, setComments] = useState([]);

    /* ===================== CHECK EXISTING ENTRY ===================== */
    useEffect(() => {
        const checkEntry = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/entries/date/${formData.date}`);
                if (res.data) {
                    setExistingEntry(res.data);
                    setFormData(res.data);
                    setIsReadOnly(true);
                    
                    // Fetch comments
                    const commRes = await axios.get(`${import.meta.env.VITE_API_URL}/entries/comments/${res.data._id}`);
                    setComments(commRes.data);
                } else {
                    setExistingEntry(null);
                    setFormData({ ...initialFormData, date: formData.date });
                    setIsReadOnly(false);
                    setComments([]);
                }
            } catch (err) {
                console.error('Check entry error', err);
            }
        };
        checkEntry();
    }, [formData.date]);

    /* ===================== OPTIMIZED STATE UPDATE ===================== */
    const handleNestedChange = useCallback((section, field, value) => {
        if (isReadOnly) return;
        setFormData(prev => {
            if (prev[section][field] === value) return prev;

            return {
                ...prev,
                [section]: {
                    ...prev[section],
                    [field]: value
                }
            };
        });
    }, [isReadOnly]);

    /* ===================== SUBMIT ===================== */
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isReadOnly) return;
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/entries`, formData);
            alert('Submitted! Awaiting review.');
            onSuccess && onSuccess();
        } catch (err) {
            alert(err.response?.data?.message || 'Error submitting');
        }
    };

    const formatTime12h = (time24) => {
        if (!time24 || typeof time24 !== 'string' || !time24.includes(':')) return time24;
        const [hours, minutes] = time24.split(':');
        let h = parseInt(hours);
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${h}:${minutes} ${ampm}`;
    };

    /* ===================== PRESCRIBED VALUE ===================== */
    const prescribed = (key) => {
        let val = config?.[key];
        if (val === undefined || val === null) return '—';

        if (typeof val === 'object' && !Array.isArray(val) && 'target' in val) {
            val = val.target;
        }

        if (Array.isArray(val)) return val.join('-');
        if (typeof val === 'boolean') return val ? 'Required' : 'Optional';

        // Format time if it's a time field
        if (key.toLowerCase().includes('time')) {
            return formatTime12h(val);
        }

        return val;
    };

    /* ===================== UI ===================== */
    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '50px' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>
                Daily Progress Entry
            </h2>

            {isReadOnly && (
                <div style={{ 
                    background: '#fcf8e3', 
                    padding: '20px', 
                    borderRadius: '12px', 
                    marginBottom: '24px', 
                    border: '1px solid #faebcc',
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '15px' }}>
                        <p style={{ fontWeight: '700', color: '#8a6d3b', fontSize: '18px' }}>
                            Record Found for {formData.date}
                        </p>
                        <p style={{ fontSize: '14px', marginTop: '4px', color: '#8a6d3b' }}>
                            Status: <span style={{ textTransform: 'uppercase', fontWeight: '800' }}>{existingEntry.status}</span>
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', borderTop: '1px solid #faebcc', paddingTop: '15px' }}>
                        <div>
                            <p style={{ fontSize: '12px', color: '#8a6d3b', textTransform: 'uppercase', letterSpacing: '1px' }}>Score Awarded</p>
                            <p style={{ fontSize: '24px', fontWeight: '900', color: '#1A3263' }}>{existingEntry.score?.total || 0}/100</p>
                        </div>
                        {existingEntry.ap_id && (
                            <div>
                                <p style={{ fontSize: '12px', color: '#8a6d3b', textTransform: 'uppercase', letterSpacing: '1px' }}>Validator</p>
                                <p style={{ fontSize: '16px', fontWeight: '700', color: '#1A3263' }}>{existingEntry.ap_id.name}</p>
                            </div>
                        )}
                    </div>

                    {comments.length > 0 && (
                        <div style={{ marginTop: '20px', borderTop: '1px solid #faebcc', paddingTop: '15px' }}>
                            <p style={{ fontSize: '12px', color: '#8a6d3b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Remarks / Feedback</p>
                            {comments.map((c, i) => (
                                <div key={i} style={{ background: 'white', padding: '10px', borderRadius: '8px', marginBottom: '8px', borderLeft: '4px solid #FAB95B' }}>
                                    <p style={{ fontSize: '13px', fontWeight: '600', color: '#1A3263' }}>{c.user_id?.name} ({c.role}):</p>
                                    <p style={{ fontSize: '14px', color: '#444', marginTop: '2px' }}>{c.message}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* DATE */}
            <div style={{ marginBottom: '20px', maxWidth: '200px' }}>
                <label style={{ fontWeight: '700', fontSize: '14px' }}>Select Date</label>
                <input
                    type="date"
                    className="input"
                    value={formData.date}
                    onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                    }
                />
            </div>

            <div className="form-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '24px'
            }}>

                {/* ROUTINE */}
                <div className="card">
                    <h3><Clock size={18} /> Daily Routine</h3>

                    <FieldRow label="Wakeup Time" prescribedVal={prescribed('wakeupTime')}>
                        <TimeInput12h 
                            value={formData.routine.wakeupTime}
                            disabled={isReadOnly}
                            onChange={(val) => handleNestedChange('routine', 'wakeupTime', val)}
                        />
                    </FieldRow>

                    <FieldRow label="Miracle Morning" prescribedVal={prescribed('miracleMorning')}>
                        <select className="input"
                            disabled={isReadOnly}
                            value={formData.routine.miracleMorning}
                            onChange={(e) => handleNestedChange('routine', 'miracleMorning', e.target.value)}
                        >
                            <option value="NP">NP</option>
                            <option value="P">P</option>
                        </select>
                    </FieldRow>

                    <FieldRow label="Screen-Off (mins)" prescribedVal={prescribed('screenOffDuration')}>
                        <input type="number" className="input"
                            disabled={isReadOnly}
                            value={formData.routine.screenOffDuration}
                            onChange={(e) => handleNestedChange('routine', 'screenOffDuration', parseInt(e.target.value) || 0)}
                        />
                    </FieldRow>

                    <FieldRow label="Bedtime" prescribedVal={prescribed('bedTime')}>
                        <TimeInput12h 
                            value={formData.routine.bedTime}
                            disabled={isReadOnly}
                            onChange={(val) => handleNestedChange('routine', 'bedTime', val)}
                        />
                    </FieldRow>

                    <FieldRow label="Reading (mins)" prescribedVal={prescribed('readingTime')}>
                        <input type="number" className="input"
                            disabled={isReadOnly}
                            value={formData.routine.readingTime}
                            onChange={(e) => handleNestedChange('routine', 'readingTime', parseInt(e.target.value) || 0)}
                        />
                    </FieldRow>
                </div>

                {/* SUPPLEMENTS */}
                <div className="card">
                    <h3><Pill size={18} /> Supplements</h3>

                    {Object.keys(formData.supplements).map(s => (
                        <FieldRow key={s} label={s} prescribedVal={prescribed(s)}>
                            <SupplementInputs
                                name={s}
                                value={formData.supplements[s]}
                                onChange={(field, val) => !isReadOnly && handleNestedChange('supplements', field, val)}
                            />
                        </FieldRow>
                    ))}

                    <FieldRow label="Water Intake (L)" prescribedVal={prescribed('waterIntake')}>
                        <input type="number" step="0.1" className="input"
                            disabled={isReadOnly}
                            value={formData.health.waterIntake}
                            onChange={(e) => handleNestedChange('health', 'waterIntake', parseFloat(e.target.value) || 0)}
                        />
                    </FieldRow>
                </div>

                {/* PEOPLE */}
                <div className="card">
                    <h3><Users size={18} /> People Skills</h3>

                    <FieldRow label="Gift Audio" prescribedVal={prescribed('giftAudio')}>
                        <select className="input"
                            disabled={isReadOnly}
                            value={formData.peopleSkills.giftAudio}
                            onChange={(e) => handleNestedChange('peopleSkills', 'giftAudio', e.target.value)}
                        >
                            <option value="NC">NC</option>
                            <option value="C">C</option>
                        </select>
                    </FieldRow>

                    <FieldRow label="Listening (Marks)" prescribedVal={prescribed('listening')}>
                        <input type="number" className="input"
                            disabled={isReadOnly}
                            value={formData.peopleSkills.listening}
                            onChange={(e) => handleNestedChange('peopleSkills', 'listening', parseInt(e.target.value) || 0)}
                        />
                    </FieldRow>

                    <FieldRow label="Appreciation (Marks)" prescribedVal={prescribed('appreciation')}>
                        <input type="number" className="input"
                            disabled={isReadOnly}
                            value={formData.peopleSkills.appreciation}
                            onChange={(e) => handleNestedChange('peopleSkills', 'appreciation', parseInt(e.target.value) || 0)}
                        />
                    </FieldRow>

                    <FieldRow label="Negative Count" prescribedVal={prescribed('negativeCount')}>
                        <input type="number" className="input"
                            disabled={isReadOnly}
                            value={formData.peopleSkills.negativeCount}
                            onChange={(e) => handleNestedChange('peopleSkills', 'negativeCount', parseInt(e.target.value) || 0)}
                        />
                    </FieldRow>
                </div>

            </div>

            {!isReadOnly && (
                <button type="submit" className="btn btn-primary" style={{ marginTop: '30px', width: '100%' }}>
                    Submit Daily Progress
                </button>
            )}
        </form>
    );
};

export default DailyHabitForm;