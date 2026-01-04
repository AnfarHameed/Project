const components = {
    navbar: function () {
        const user = auth.getCurrentUser();
        return `
        <nav class="navbar" id="navbar">
            <div class="container nav-container">
                <a href="index.html" class="logo">Pat</a>
                <div class="menu-toggle" onclick="toggleMenu()">
                    <i class="fas fa-bars"></i>
                </div>
                <ul class="nav-links">
                    <li><a href="index.html" class="nav-link">Home</a></li>
                    <li><a href="properties.html" class="nav-link">Properties</a></li>
                    <li><a href="stays.html" class="nav-link">Stays</a></li>
                    <li><a href="agents.html" class="nav-link">Agents</a></li>
                    <li><a href="about.html" class="nav-link">About</a></li>
                    <li><a href="contact.html" class="nav-link">Contact</a></li>
                    <li><a href="#" id="nav-news" class="nav-link">Market News <span class="live-badge" style="display:none"></span></a></li>
                    ${user ?
                `<li><a href="dashboard.html" class="btn btn-gold">Dashboard</a></li>
                         <li><a href="#" onclick="auth.logout()" class="nav-link">Logout</a></li>` :
                `<li><a href="login.html" class="btn btn-gold">Login</a></li>`
            }
                </ul>
            </div>
        </nav>
        `;
    },

    footer: function () {
        return `
        <footer>
            <div class="container">
                <div class="footer-content">
                    <div class="footer-col">
                        <h4>Pat</h4>
                        <p style="color: #aaa; font-size: 0.9rem;">redefining luxury living and travel experiences worldwide.</p>
                        <div class="social-icons">
                            <a href="#"><i class="fab fa-facebook-f"></i></a>
                            <a href="#"><i class="fab fa-instagram"></i></a>
                            <a href="#"><i class="fab fa-twitter"></i></a>
                            <a href="#"><i class="fab fa-linkedin-in"></i></a>
                        </div>
                    </div>
                    <div class="footer-col">
                        <h4>Marketplace</h4>
                        <ul class="footer-links">
                            <li><a href="properties.html">Buy Properties</a></li>
                            <li><a href="properties.html?type=rent">Rent Properties</a></li>
                            <li><a href="stays.html">Luxury Stays</a></li>
                            <li><a href="dashboard.html">List Your Property</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h4>Company</h4>
                        <ul class="footer-links">
                            <li><a href="about.html">About Us</a></li>
                            <li><a href="contact.html">Contact</a></li>
                            <li><a href="#">Careers</a></li>
                            <li><a href="#">Privacy Policy</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h4>Newsletter</h4>
                        <p style="color: #aaa; font-size: 0.9rem; margin-bottom: 15px;">Subscribe for exclusive offers.</p>
                        <div style="display: flex;">
                            <input type="email" placeholder="Email Address" style="padding: 10px; border: none; outline: none; border-radius: 5px 0 0 5px; width: 100%;">
                            <button class="btn btn-gold" style="border-radius: 0 5px 5px 0; padding: 10px 15px;">Go</button>
                        </div>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; 2025 Pat. All Rights Reserved.</p>
                </div>
            </div>
        </footer>
        `;
    }
};

// Global toggle menu helper
window.toggleMenu = function () {
    const navLinks = document.querySelector('.nav-links');
    navLinks.classList.toggle('active');
};
