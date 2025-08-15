import React, { useState } from 'react';
import './TaskForm.css';

const TaskForm = () => {
  const [task, setTask] = useState({
    title: '',
    priority: 'Orta',
    dueDate: '',
    notes: '',
    topic: ''
  });

  const topics = [
    'Ev İşleri',
    'İş',
    'Alışveriş',
    'Sağlık',
    'Eğitim',
    'Sosyal'
  ];

  const handleTopicSelect = (selectedTopic) => {
    setTask({ ...task, topic: selectedTopic });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Add task saving logic here
    console.log('Task saved:', task);
  };

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <h2>Yeni Görev Ekle</h2>
      
      <div className="form-group">
        <label>Görev Başlığı</label>
        <input
          type="text"
          placeholder="Görev başlığını girin..."
          value={task.title}
          onChange={(e) => setTask({ ...task, title: e.target.value })}
        />
      </div>

      <div className="topic-buttons">
        <label>Konu</label>
        <div className="button-group">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              className={`topic-button ${task.topic === topic ? 'active' : ''}`}
              onClick={() => handleTopicSelect(topic)}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label>Öncelik</label>
        <select 
          value={task.priority}
          onChange={(e) => setTask({ ...task, priority: e.target.value })}
        >
          <option>Düşük</option>
          <option>Orta</option>
          <option>Yüksek</option>
        </select>
      </div>

      <div className="form-group">
        <label>Bitiş Tarihi</label>
        <input
          type="date"
          value={task.dueDate}
          onChange={(e) => setTask({ ...task, dueDate: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label>Notlar</label>
        <textarea
          placeholder="Görev hakkında notlar..."
          value={task.notes}
          onChange={(e) => setTask({ ...task, notes: e.target.value })}
        />
      </div>

      <button type="submit" className="submit-button">Kaydet</button>
    </form>
  );
};

export default TaskForm;
