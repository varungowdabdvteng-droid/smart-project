export const triggerCelebration = () => {
    const colors = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'];
    const count = 50;
    
    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        
        // Random properties
        const color = colors[Math.floor(Math.random() * colors.length)];
        const left = Math.random() * 100 + 'vw';
        const duration = Math.random() * 3 + 2 + 's';
        const delay = Math.random() * 2 + 's';
        const size = Math.random() * 10 + 5 + 'px';
        
        piece.style.background = color;
        piece.style.left = left;
        piece.style.width = size;
        piece.style.height = size;
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.animation = `confetti-fall ${duration} linear ${delay} forwards`;
        
        document.body.appendChild(piece);
        
        // Cleanup
        setTimeout(() => {
            piece.remove();
        }, 5000);
    }
};
