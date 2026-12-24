import React, { useState } from 'react';
import { CheckCircle2, ListTodo, Plus } from 'lucide-react';
import type { UkBackendHook } from './useUkBackendWorkspace';
import {
  createUkBackendTask,
  recommendUkBackendTasks,
  updateUkBackendTask,
} from '../../services/ukBackendClient';

export const UkCloudTasksPanel: React.FC<{ backend: UkBackendHook }> = ({ backend }) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  if (backend.phase !== 'READY' || !backend.workspace) return null;
  const tasks = backend.workspace.tasks;
  const pending = tasks.filter((task) => task.status === 'OPEN');
  const done = tasks.filter((task) => task.status === 'DONE');
  const overdue = pending.filter(
    (task) => task.dueAt !== null && new Date(task.dueAt).getTime() < Date.now()
  );

  return (
    <section className="uk-subsection uk-cloud-tasks" aria-labelledby="uk-cloud-tasks-heading" data-uk-cloud-tasks>
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">P6 · Founder tasks and readiness</p>
          <h3 id="uk-cloud-tasks-heading">Pending tasks from actual founder gaps</h3>
        </div>
        <button
          type="button"
          className="button button-glass"
          disabled={backend.busy}
          onClick={() =>
            void backend.perform('Recommending founder tasks', () =>
              recommendUkBackendTasks(backend.workflowDetail?.record.id)
            )
          }
        >
          <ListTodo aria-hidden="true" />
          Recommend tasks from gaps
        </button>
      </div>
      <p className="fine-print">
        {pending.length} open · {done.length} completed · {tasks.length} total · {overdue.length} overdue. Task
        completion is explicit and audited; it never implies a fact, email or application was approved.
      </p>
      <div className="uk-cloud-task-create">
        <label>
          <span>New founder task</span>
          <input
            aria-label="New task title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Obtain bank statement for maintenance funds"
          />
        </label>
        <label>
          <span>Due date (deadline)</span>
          <input
            type="date"
            aria-label="New task due date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>
        <label>
          <span>Priority</span>
          <select aria-label="New task priority" value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)}>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </label>
        <button
          type="button"
          className="button button-warm"
          disabled={backend.busy || title.trim().length < 2}
          onClick={async () => {
            const created = await backend.perform(
              'Creating founder task',
              () =>
                createUkBackendTask({
                  title: title.trim(),
                  priority,
                  dueAt: dueDate ? new Date(`${dueDate}T12:00:00.000Z`).toISOString() : null,
                  workflowId: backend.workflowDetail?.record.id ?? null,
                }),
              { successNotice: 'Founder task created on the server.' }
            );
            if (created) {
              setTitle('');
              setDueDate('');
              setPriority('MEDIUM');
            }
          }}
        >
          <Plus aria-hidden="true" />
          Add task with deadline
        </button>
      </div>
      {tasks.length === 0 ? (
        <p className="fine-print">No tasks yet. Initialize a workflow or recommend tasks from current gaps.</p>
      ) : (
        <div className="uk-cloud-task-list">
          {tasks.slice(0, 40).map((task) => (
            <article key={task.id} className="uk-cloud-task" data-uk-task-status={task.status}>
              <div>
                <strong>{task.title}</strong>
                <span className="mono-note">{task.category} · {task.priority} · {task.status}{task.dueAt ? ` · due ${task.dueAt}` : ''}</span>
                <p className="fine-print">{task.description}</p>
              </div>
              {task.status !== 'DONE' ? (
                <button
                  type="button"
                  className="button button-glass"
                  disabled={backend.busy}
                  onClick={() =>
                    void backend.perform('Completing task', () =>
                      updateUkBackendTask(task.id, 'DONE')
                    )
                  }
                >
                  <CheckCircle2 aria-hidden="true" />
                  Mark done
                </button>
              ) : (
                <span className="evidence-badge" data-level="actual">DONE</span>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
