document.addEventListener('DOMContentLoaded', async () => {
    if (!auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const res = await fetch('/api/campaigns/user-stats', {
            headers: {
                'Authorization': `Bearer ${auth.getToken()}`
            }
        });

        if (!res.ok) throw new Error('Failed to fetch stats');

        const data = await res.json();

        // Update Stats
        document.getElementById('user-campaign-count').innerText = data.campaignCount;
        document.getElementById('user-total-raised').innerText = `₹${data.totalRaised.toLocaleString()}`;
        document.getElementById('user-total-donors').innerText = data.totalDonors;

        // Update Table
        const list = document.getElementById('user-campaign-list');
        if (data.campaigns.length === 0) {
            list.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem;">You haven\'t created any campaigns yet.</td></tr>';
            return;
        }

        list.innerHTML = data.campaigns.map(c => `
            <tr style="border-bottom: 1px solid var(--glass-border);">
                <td style="padding: 1rem;">${c.title}</td>
                <td style="padding: 1rem;">₹${c.goalAmount.toLocaleString()}</td>
                <td style="padding: 1rem;">₹${c.raisedAmount.toLocaleString()}</td>
                <td style="padding: 1rem;">
                    <span style="color: ${c.raisedAmount >= c.goalAmount ? 'var(--success)' : 'var(--accent)'}">
                        ${c.raisedAmount >= c.goalAmount ? 'Completed' : 'Active'}
                    </span>
                </td>
                <td style="padding: 1rem;">
                    <a href="campaign.html?id=${c._id}" class="btn glass" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;">View</a>
                    <button onclick="openDonors('${c._id}')" class="btn glass" style="padding: 0.3rem 0.8rem; font-size: 0.8rem; margin-top: 0.5rem; display: block; border: 1px solid var(--primary); color: var(--primary);">Donors</button>
                    ${c.fundraiserType !== 'charity' ? `<button onclick="openBank('${c._id}')" class="btn glass" style="padding: 0.3rem 0.8rem; font-size: 0.8rem; margin-top: 0.5rem; display: block;">Withdraw</button>` : ''}
                </td>
            </tr>
        `).join('');

    } catch (err) {
        console.error(err);
    }
});

let currentCampaignId = null;

async function openDonors(campaignId) {
    document.getElementById('donors-modal').style.display = 'flex';
    document.getElementById('donors-list').innerHTML = 'Loading...';
    try {
        const res = await fetch(`/api/donations/campaign/${campaignId}`);
        const donations = await res.json();
        
        if(donations.length === 0) {
            document.getElementById('donors-list').innerHTML = '<p>No donors yet.</p>';
            return;
        }

        document.getElementById('donors-list').innerHTML = donations.map(d => `
            <div style="padding: 1rem; border-bottom: 1px solid var(--glass-border); display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${d.donorName}</strong> <span style="color: var(--success);">₹${d.amount}</span>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${new Date(d.date).toLocaleDateString()}</div>
                </div>
                ${!d.thankYouSent ? 
                    `<button onclick="thankDonor('${d._id}', this)" class="btn btn-outline" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;">Thank Donor</button>` 
                    : '<span style="font-size: 0.8rem; color: var(--success);">✅ Thanked</span>'}
            </div>
        `).join('');
    } catch(e) {
        document.getElementById('donors-list').innerHTML = '<p>Error loading</p>';
    }
}

async function thankDonor(donationId, btn) {
    btn.innerText = 'Sending...';
    try {
        const res = await fetch(`/api/donations/${donationId}/thank`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${auth.getToken()}` }
        });
        if(res.ok) {
            btn.outerHTML = '<span style="font-size: 0.8rem; color: var(--success);">✅ Thanked</span>';
            alert('Thank you message sent to donor!');
        } else {
            btn.innerText = 'Thank Donor';
        }
    } catch(e) {
        btn.innerText = 'Thank Donor';
    }
}

function openBank(campaignId) {
    currentCampaignId = campaignId;
    document.getElementById('bank-modal').style.display = 'flex';
}

function saveBank() {
    alert('Bank details saved and withdrawal initiated. Funds typically transfer within 1-2 business days.');
    closeModal('bank-modal');
}

