# Robotics site page guide

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

The site serves four groups: students exploring robotics, current team members, families looking for events, and people who may support the team. Each page should answer one useful question and offer a clear next step.

| Page | Main question | Next step |
| --- | --- | --- |
| Home | What does this club do, and where should I start? | Explore engineering, ask about joining, or see events. |
| Robot engineering | How do teams reason about movement, mechanisms, and sensing? | Try a small design exercise, then open the learning lab. |
| Learning lab | How do desired motions affect mecanum wheel speeds? | Change one input at a time, then compare with path planning. |
| Autonomous simulator | How do waypoints change a route? | Compare routes, then explore the wheel motion behind them. |
| Team | Who contributes, and how can I ask to join? | Explore the roster and contact the school. The roster requires sign-in. |
| Jams & events | What is happening, when, where, and how can I participate? | Open the current event details or contact the school about a future collaboration. |
| Arcade | Can I explore robot driving in a playful way? | Play a round, then explore real robot design questions. |
| Sponsorship | What help is useful, and how do I begin? | Contact the school to confirm current needs and contribution details. |

## Editing guidelines

- Keep one page heading per page. The heading and short introduction are editable in Puck. Feature modules may have their own section headings.
- Let the introduction lead directly to the page's main content. Avoid repeating the page title and description inside the feature module.
- Keep the common task visible: roster search, a learning control, event details, game start, or school contact. Put filters, technical settings, and optional guidance behind a clearly named disclosure.
- When a filter or mode changes the view, show the selected state and offer an obvious way to reset an empty result.
- Give each page a concrete action. Link to a relevant page or to the school contact route; avoid vague “learn more” buttons.
- Present the simulator, calculator, and arcade as learning tools. Do not imply they show measurements from a team robot or predict competition performance.
- Publish dates, locations, registration links, and flyers from the shared event catalog. Check them when an event changes or ends.
- Add real robot profiles, awards, impact numbers, and sponsor recognition only when the team has approved the underlying facts and media. Do not turn concept examples into claims about a built robot.
- Confirm financial and tax details with the school before publishing a sponsorship claim. The site directs contributions through the school.
- Keep student profiles relevant to the team. Review personal details before publishing them to a signed-in audience.

Puck edits page templates in `templates/`. Feature modules such as Credits live under `src/features/`; shared UI and other site components live in `src/components/`. Editing a page introduction in Puck does not change copy inside those modules. When the deployed editor is configured with `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO`, its API reads page JSON from the configured GitHub branch and editor saves commit there. Static discovery HTML is generated at build time, so a deployment is needed to refresh that generated output.
