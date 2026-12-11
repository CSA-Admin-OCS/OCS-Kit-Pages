class StockMoodModal {
    constructor(endpoint = '/api/stock-mood') {
      this.endpoint = endpoint;
      this.modal = null;
      this.createModal();
    }
  
    createModal() {
      this.modal = document.createElement('div');
      this.modal.id = 'stockMoodModal';
      Object.assign(this.modal.style, {
        position: 'fixed',
        top: '80px',
        left: '20px',
        backgroundColor: '#f9f9f9',
        border: '1px solid #ccc',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
        fontFamily: 'Segoe UI, sans-serif',
        zIndex: '1000',
        width: '260px'
      });
  
      this.modal.innerHTML = `
        <div class="ocs-stockmoodmodal-5">
          📈 How are you feeling about the stock market today?
        </div>
        <div class="ocs-stockmoodmodal-4">
          <button data-mood="Good" class="ocs-stockmoodmodal-3">Good</button>
          <button data-mood="Medium" class="ocs-stockmoodmodal-2">Medium</button>
          <button data-mood="Bad" class="ocs-stockmoodmodal-1">Bad</button>
        </div>
      `;
  
      const buttons = this.modal.querySelectorAll('button');
      buttons.forEach(button => {
        button.addEventListener('click', () => this.handleMoodClick(button.dataset.mood));
      });
  
      document.body.appendChild(this.modal);
      console.log("📊 Stock Mood Modal created successfully.");
    }
  
    async handleMoodClick(mood) {
      try {
        const response = await fetch(this.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            mood,
            timestamp: new Date().toISOString()
          })
        });
  
        if (!response.ok) throw new Error('Failed to send mood');
        const result = await response.json();
        alert(`Thanks for your response: ${mood}`);
        console.log("✅ Mood successfully sent to backend:", result);
  
      } catch (err) {
        console.error("❌ Error sending mood:", err);
        alert("Oops! Something went wrong while submitting your mood.");
      }
    }
  }
  
  export default StockMoodModal;
  