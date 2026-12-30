import { CanvasError, createCanvas, joinSession } from '@microsoft/copilot-sdk/extension';
import { basename, isAbsolute, resolve } from 'node:path';
import declaration from './extension.json' with { type: 'json' };
import { feedbackNotifier } from './notification.mjs';

const instances = new Map();
let startReview;

function getInstance(instanceId) {
  const instance = instances.get(instanceId);
  if (!instance || instance.review.isClosed()) {
    throw new CanvasError('review_not_open', 'Open a Markdown review before using this action.');
  }
  return instance;
}

function documentPath(markdownPath, workingDirectory) {
  if (typeof markdownPath !== 'string' || !markdownPath.trim()) {
    throw new CanvasError('invalid_document_path', 'Provide a Markdown file path.');
  }
  if (!isAbsolute(markdownPath) && !workingDirectory) {
    throw new CanvasError('workspace_unavailable', 'Use an absolute Markdown path because no workspace path is available.');
  }
  return isAbsolute(markdownPath) ? resolve(markdownPath) : resolve(workingDirectory, markdownPath);
}

async function startDocumentReview(filePath, onFeedback) {
  if (!startReview) {
    try {
      ({ startReview } = await import('../../../skills/annotate-markdown/scripts/review.mjs'));
    } catch (error) {
      if (['ERR_MODULE_NOT_FOUND', 'MODULE_NOT_FOUND'].includes(error.code)) {
        throw new CanvasError(
          'review_dependencies_missing',
          'Markdown review dependencies are missing. Run `npm ci --prefix skills/annotate-markdown --ignore-scripts --no-audit --no-fund` from the workspace, then reload extensions.',
        );
      }
      throw error;
    }
  }
  return startReview(filePath, { allowEmbedding: true, onFeedback });
}

async function closeInstance(instanceId) {
  const instance = instances.get(instanceId);
  if (!instance) return;
  await instance.review.close();
  if (instances.get(instanceId) === instance) instances.delete(instanceId);
}

const handlers = {
  get_review_status: async ({ instanceId }) => getInstance(instanceId).review.status(),
  acknowledge_feedback: async ({ instanceId, input }) => {
    const { review } = getInstance(instanceId);
    try {
      return await review.acknowledge(input);
    } catch (error) {
      throw new CanvasError('feedback_ack_failed', error.message);
    }
  },
  finish_review: async ({ instanceId }) => {
    const instance = getInstance(instanceId);
    await closeInstance(instanceId);
    return { status: 'finished', filePath: instance.filePath };
  },
};

await joinSession({
  canvases: {
    definitions: declaration.canvases.map(canvas => createCanvas({
      ...canvas,
      actions: canvas.actions.map(action => ({ ...action, handler: handlers[action.name] })),
      open: async ({ instanceId, input, workingDirectory, session }) => {
        const filePath = documentPath(input.markdownPath, workingDirectory);
        const current = instances.get(instanceId);
        if (current && !current.review.isClosed() && current.filePath === filePath) {
          if (current.sessionRef.current.sessionId !== session.sessionId) {
            throw new CanvasError('review_session_mismatch', 'This review belongs to a different session.');
          }
          current.sessionRef.current = session;
          return { title: basename(filePath), url: current.review.url };
        }
        if (current) await closeInstance(instanceId);

        let review;
        const sessionRef = { current: session };
        try {
          review = await startDocumentReview(filePath, feedbackNotifier(sessionRef, instanceId));
        } catch (error) {
          if (error instanceof CanvasError) throw error;
          throw new CanvasError(error.status ? 'invalid_review_request' : 'review_start_failed', error.message);
        }
        instances.set(instanceId, { filePath: review.filePath, review, sessionRef });
        return { title: basename(review.filePath), url: review.url };
      },
      onClose: async ({ instanceId }) => closeInstance(instanceId),
    })),
  },
});
