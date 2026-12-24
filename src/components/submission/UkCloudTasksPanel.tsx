import React from 'react';
import { CheckCircle2, ListTodo } from 'lucide-react';
import type { UkBackendHook } from './useUkBackendWorkspace';
import { recommendUkBackendTasks, updateUkBackendTask } from '../../services/ukBackendClient';

export const UkCloudTasksPanel: React.FC<{ backend: UkBackendHook }> = ({ backend }) => {
  if (backend.phase !== 'READY' || !backend.workspace) return null;
  const tasks = backend.workspace.tasks;
  const pending = tasks.filter((task) => task.status === 'OPEN');
  const done = tasks.filter((task) => task.status === 'DONE');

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
        {pending.length} open · {done.length} completed · {tasks.length} total. Task completion is explicit and
        audited; it never implies a fact, email or application was approved.
      </p>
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
