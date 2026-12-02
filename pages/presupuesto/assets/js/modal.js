

// ------------------- Modal Votaciones -------------------
const voteModal = document.getElementById("votacionesModal");
const openVoteBtn = document.getElementById("openVotacionesBtn");
const closeVoteModalBtn = document.getElementById("closeVotacionesBtn");

function openVotacionesModal() {
  voteModal.style.display = "block";
}

function closeVotacionesModal() {
  voteModal.style.display = "none";
}

openVoteBtn.onclick = openVotacionesModal;
closeVoteModalBtn.onclick = closeVotacionesModal;

voteModal.addEventListener('click', (event) => {
  if (event.target === voteModal) closeVotacionesModal();
});
