const input = document.getElementById('url')
const problem = document.getElementById('problem')

window.posSetup.state().then((state) => {
  input.value = state.url
  problem.textContent = state.problem
})

document.querySelector('form').addEventListener('submit', async (event) => {
  event.preventDefault()
  problem.textContent = ''
  if (!(await window.posSetup.connect(input.value))) problem.textContent = 'That is not a valid server address.'
})
