# Github Copilot, Auto

## Prompt 1

You are an expert on building WebApps with React + Nodejs.
We are developing the 'positions' pages. So far, /positions is not making any api call, is simply harcoding the values. Take the following steps:

- analyze in /backend if GET positions endpoint is implemented, if not, implementing and update api-spec.yaml.
- call that endpoint in the /positions page instead of harcoding the values
- display the real values

## Prompt 2

Fantastic. Now, we need to focus on the Detail Page of each position. For now, You MUST:

- add new page /positions/:positionId. Add a route, so if I reload the page, I remain in the position's detail page
- add a 'back' button so I can return to the positions list page
- add the title of the position

## Prompt 3

Fantastic. Now, lets focus on the content of the Position Page.
First of all, lets head to the backend. Please, update the api-spec.yaml with the following information:

- Document /positions/1/interviewFlow endpoint
- Add missing properties for /positions/1/candidates

## Prompt 4

Great. Now, lets implement the content of the page in the Frontend. We need to display the candidates in the following way:

- Fetch interview steps from /positions/:id/interviewFlow
- Fetch candidates from /positions/:id/candidates. You can think of making these calls in parallel to improve performance.
- Use a Kanban view
  - You need to display a column for each interview's step
  - For each column, include the title of the step on the top
- For each candidate, create a card:
  - place it in its corresponding interview step
  - include in the card the name of the candidate
  - include the averageScore (green dot for each score)

- Keep in mind to follow Mobile First Design. For mobiles, include the interview steps vertically taking the full widths

Look at @api-spec.yaml for the API contract.

## Prompt 5

Fantastic. Fix one thing. If there are no interview steps, show a message

## Prompt 6

Great. Now, lets focus on candidates management. As you sugggested before:

- add drag-and-drop between columns and persist stage changes to backend when a card moves
- Give feedback to the user:
  - that is selectable
  - loaders, confirmation message, etc
