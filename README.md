# Markdown Margin

Review Markdown in your browser or in a Copilot Canvas, leave feedback where
it belongs, and let your agent revise the source. Margin turns document
review into a simple loop: **read, comment, apply, review again**.

## What you can do

**Leave feedback where it belongs.** Select a passage to comment, or add a
one-click **Delete** or **Refine** request.

![Selection popup with Comment, Delete, ? Ask, and Refine actions](docs/selection-demo.png)

**Ask and get an answer.** Choose **? Ask** for a question about selected text.
Your agent must answer, even if it also fixes an obvious defect. Each submitted
comment gets an **Answer** and **Action taken** card, plus a brief chat reply.
Question-only replies can leave the document unchanged; additional edits must
be explained explicitly. Cards remain visible after source refreshes and later
submissions during the same review session.

![An answered question with separate Answer and Action taken sections](docs/answers-demo.png)

**Review drafts before applying.** Save and edit comments, then submit them
together. The preview refreshes after your agent edits the source; existing
drafts are kept and changed source anchors can be reselected.

![A saved question draft with Question - answer required, Refine, and Delete controls](docs/comments-demo.png)

**Review images and diagrams too.** View local images and Mermaid diagrams,
switch to their source code, and comment on the whole image, graph, or a code
passage. Both have fit and zoom controls.

![Mermaid workflow with graph and zoom controls on the left and code and comment controls on the right](docs/mermaid-demo.png)

## How to use

The skill drives the review; the browser and Canvas are two ways to use it.
Both require Node.js 22 or later and can be tried with the fictional
[release review example](examples/release-review.md) shown above.

### Browser review — compatible coding agents

The browser workflow is not tied to GitHub Copilot. You can try it with
Copilot, Claude Code, Codex, or another coding agent that can follow the skill
instructions, run local Node.js commands, and read and edit the Markdown file.
The browser must be able to reach the agent's local review server.

1. Load the [English skill](skills/annotate-markdown/SKILL.md) or the
   [Chinese skill](skills/annotate-markdown-cn/SKILL.md) using your agent's
   skill setup. If it doesn't discover skills automatically, point it at the
   skill instructions in this checkout.
2. Ask: **"Use annotate-markdown to review examples/release-review.md in my
   browser."** If your agent exposes it as a slash command, you can also use
   `/annotate-markdown examples/release-review.md`.
3. Open the private local link the agent provides.

### Canvas review — GitHub Copilot in VS Code

Use a local VS Code desktop session with the **Copilot** harness in the Chat
view or Agents window. The deprecated harness named **Local** does not
support Canvas, even though Copilot can run locally.

1. Open this repository as a workspace so Copilot can discover its
   [Markdown Review Canvas extension](.github/extensions/markdown-review/).
2. Check that `chat.canvases.enabled` is on in VS Code application settings.
   If you change it, start a new Copilot session. See the
   [VS Code Canvas docs](https://code.visualstudio.com/docs/agents/run/canvases).
3. Ask: **"Use annotate-markdown to review examples/release-review.md in the
   Markdown Review Canvas."** This extension is scoped to the workspace;
   no global plugin is required.

### Canvas review — GitHub Copilot app

The standalone GitHub Copilot app also supports repository-scoped Canvas
extensions, the same format Markdown Review uses. The app doesn't use the
VS Code setting above. Markdown Review has been verified in VS Code, but
hasn't yet been tested in the standalone app.

1. Start a session in this repository. Select **This computer** for the
   environment and **Current checkout** to use your existing local files.
2. Ask: **"Use annotate-markdown to review examples/release-review.md in the
   Markdown Review Canvas."** The app displays canvases in its right side panel.
   If the extension isn't available, use browser review instead.

See [Canvas extensions in the GitHub Copilot app](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions).

### In either interface

Select text and save your comments or questions as drafts. Click
**Apply feedback** when you're ready to submit. In Canvas, tell Copilot in chat
that feedback is ready so it can fetch the batch. If your browser-mode agent
doesn't resume automatically, tell it the same. Review the answer/action cards
and any source changes, then choose **Finish review** when you're done.

## Privacy

The preview stays local. Keep its private review link to yourself.
Only local PNG, JPEG, GIF, and WebP images within the document folder are
displayed by default (up to 8 MiB each). For shared project images such as
`../images/diagram.png`, ask your agent to start the review with
`--image-root /absolute/path/project`. This explicitly allowed directory must
contain the document; image paths stay relative to the document and must remain
inside the allowed root, including after resolving symbolic links.
Remote images and absolute image paths remain blocked.
Neither interface edits the source directly; changes go through your agent
after you submit feedback. Canvas reviews are local to the session and are not
shared across users.
