const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
    // Vérifie si le username n'est pas vide, a une longueur minimale de 3
    // et n'existe pas déjà dans la liste des utilisateurs
    if (!username || username.length < 3) {
        return false;
    }
    
    // Vérifier si le username existe déjà
    const userExists = users.some(user => user.username === username);
    return !userExists; // Retourne true si le username est disponible
}

const authenticatedUser = (username, password) => {
    // Vérifie si les credentials correspondent à un utilisateur existant
    return users.some(user => user.username === username && user.password === password);
}

// Only registered users can login
regd_users.post("/login", (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ 
            message: "Username et password requis",
            error: "Données manquantes" 
        });
    }
    
    // Vérifier les credentials de l'utilisateur
    if (authenticatedUser(username, password)) {
        // Générer un token JWT avec expiration de 1 heure
        const accessToken = jwt.sign(
            { username: username }, 
            "access", 
            { expiresIn: '1h' }
        );
        
        // Sauvegarder les credentials dans la session
        req.session.authorization = {
            accessToken: accessToken,
            username: username
        };
        
        return res.status(200).json({ 
            message: "Login successful", 
            token: accessToken,
            username: username
        });
    } else {
        return res.status(401).json({ 
            message: "Invalid credentials",
            error: "Username ou password incorrect" 
        });
    }
});

// Add or modify a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const { review } = req.query;
    const username = req.session.authorization.username;
    
    if (!books[isbn]) {
        return res.status(404).json({ 
            message: "Livre non trouvé",
            error: "ISBN invalide" 
        });
    }
    
    if (!review) {
        return res.status(400).json({ 
            message: "Review requise",
            error: "Paramètre 'review' manquant dans les query parameters" 
        });
    }
    
    if (!books[isbn].reviews) {
        books[isbn].reviews = {};
    }
    
    const previousReview = books[isbn].reviews[username];
    books[isbn].reviews[username] = review;
    
    let message;
    if (previousReview) {
        message = "Review modifiée avec succès";
    } else {
        message = "Review ajoutée avec succès";
    }
    
    return res.status(200).json({ 
        message: message,
        isbn: isbn,
        username: username,
        review: review,
        previousReview: previousReview || "Aucune review précédente",
        allReviews: books[isbn].reviews
    });
});

// Delete a book review - TASK 9 COMPLÉTÉE
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization.username;
    
    // Vérifier si le livre existe
    if (!books[isbn]) {
        return res.status(404).json({ 
            message: "Livre non trouvé",
            error: "ISBN invalide" 
        });
    }
    
    // Vérifier si le livre a des reviews
    if (!books[isbn].reviews || Object.keys(books[isbn].reviews).length === 0) {
        return res.status(404).json({ 
            message: "Aucune review trouvée pour ce livre",
            error: "Reviews absentes" 
        });
    }
    
    // Vérifier si l'utilisateur a une review pour ce livre
    if (!books[isbn].reviews[username]) {
        return res.status(404).json({ 
            message: "Aucune review trouvée pour cet utilisateur",
            error: "Review non existante",
            username: username,
            isbn: isbn
        });
    }
    
    // Sauvegarder la review avant suppression
    const deletedReview = books[isbn].reviews[username];
    
    // Supprimer la review de l'utilisateur
    delete books[isbn].reviews[username];
    
    // Si c'était la dernière review, supprimer l'objet reviews
    if (Object.keys(books[isbn].reviews).length === 0) {
        delete books[isbn].reviews;
    }
    
    return res.status(200).json({ 
        message: "Review supprimée avec succès",
        isbn: isbn,
        username: username,
        deletedReview: deletedReview,
        remainingReviews: books[isbn].reviews || {}
    });
});

// Logout endpoint
regd_users.post("/logout", (req, res) => {
    req.session.destroy();
    return res.status(200).json({ message: "Déconnexion réussie" });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;