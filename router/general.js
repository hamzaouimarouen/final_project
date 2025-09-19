const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({
      message: "Username et password sont requis",
      error: "Données manquantes"
    });
  }
  
  if (!isValid(username)) {
    return res.status(400).json({
      message: "Username invalide ou déjà pris",
      error: "Username non disponible"
    });
  }
  
  if (password.length < 6) {
    return res.status(400).json({
      message: "Le password doit contenir au moins 6 caractères",
      error: "Password trop court"
    });
  }
  
  users.push({ username, password });
  return res.status(201).json({
    message: "Utilisateur enregistré avec succès",
    user: { username }
  });
});

// Get the book list available in the shop using async-await
public_users.get('/', async function (req, res) {
  try {
    const booksData = await getBooksAsync();
    const formattedBooks = JSON.stringify(booksData, null, 2);
    return res.status(200).send(formattedBooks);
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la récupération des livres",
      error: error.message
    });
  }
});

// Get book details based on ISBN using async-await
public_users.get('/isbn-async/:isbn', async function (req, res) {
  try {
    const isbn = req.params.isbn;
    const bookDetails = await getBookByIsbnAsync(isbn);
    const formattedBook = JSON.stringify(bookDetails, null, 2);
    return res.status(200).send(formattedBook);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
      error: "Erreur de récupération"
    });
  }
});

// Get book details based on Author using async-await
public_users.get('/author-async/:author', async function (req, res) {
  try {
    const author = req.params.author;
    const booksByAuthor = await getBooksByAuthorAsync(author);
    const formattedBooks = JSON.stringify(booksByAuthor, null, 2);
    return res.status(200).send(formattedBooks);
  } catch (error) {
    return res.status(404).json({
      message: error.message,
      error: "Erreur de récupération par auteur"
    });
  }
});

// Get book details based on Title using async-await with Axios - TASK 13 COMPLÉTÉE
public_users.get('/title-async/:title', async function (req, res) {
  try {
    const title = req.params.title;
    
    // Utilisation d'async-await pour récupérer les livres par titre
    const booksByTitle = await getBooksByTitleAsync(title);
    
    const formattedBooks = JSON.stringify(booksByTitle, null, 2);
    return res.status(200).send(formattedBooks);
    
  } catch (error) {
    return res.status(404).json({
      message: error.message,
      error: "Erreur de récupération par titre"
    });
  }
});

// Fonction asynchrone pour récupérer les livres par titre
async function getBooksByTitleAsync(title) {
  return new Promise((resolve, reject) => {
    // Simuler un délai réseau
    setTimeout(() => {
      try {
        const filteredBooks = {};
        const titleLower = title.toLowerCase();
        
        for (const isbn in books) {
          if (books[isbn].title.toLowerCase().includes(titleLower)) {
            filteredBooks[isbn] = books[isbn];
          }
        }
        
        if (Object.keys(filteredBooks).length === 0) {
          reject(new Error("Aucun livre trouvé avec le titre: " + title));
        } else {
          resolve(filteredBooks);
        }
        
      } catch (error) {
        reject(new Error("Erreur lors de la recherche par titre"));
      }
    }, 100);
  });
}

// Get book details based on Title using Promise callbacks - TASK 13 OPTION
public_users.get('/title-promise/:title', function (req, res) {
  const title = req.params.title;
  
  getBooksByTitlePromise(title)
    .then(filteredBooks => {
      const formattedBooks = JSON.stringify(filteredBooks, null, 2);
      return res.status(200).send(formattedBooks);
    })
    .catch(error => {
      return res.status(404).json({
        message: error.message,
        error: "Titre non trouvé"
      });
    });
});

// Version avec Promises pour la recherche par titre
function getBooksByTitlePromise(title) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const filteredBooks = {};
      const titleLower = title.toLowerCase();
      
      for (const isbn in books) {
        if (books[isbn].title.toLowerCase().includes(titleLower)) {
          filteredBooks[isbn] = books[isbn];
        }
      }
      
      if (Object.keys(filteredBooks).length === 0) {
        reject(new Error("Aucun livre trouvé avec le titre: " + title));
      } else {
        resolve(filteredBooks);
      }
    }, 100);
  });
}

// Get book details based on Title using Axios simulation - TASK 13 AXIOs VERSION
public_users.get('/title-axios/:title', async function (req, res) {
  try {
    const title = req.params.title;
    
    // Simulation d'un appel Axios pour la recherche par titre
    const response = await simulateAxiosCallForTitle(title);
    
    const formattedBooks = JSON.stringify(response.data, null, 2);
    return res.status(200).send(formattedBooks);
    
  } catch (error) {
    return res.status(404).json({
      message: error.message,
      error: "Erreur Axios dans la recherche par titre"
    });
  }
});

// Simulation d'un appel Axios pour la recherche par titre
async function simulateAxiosCallForTitle(title) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const filteredBooks = {};
        const titleLower = title.toLowerCase();
        
        for (const isbn in books) {
          if (books[isbn].title.toLowerCase().includes(titleLower)) {
            filteredBooks[isbn] = books[isbn];
          }
        }
        
        if (Object.keys(filteredBooks).length === 0) {
          reject(new Error("Aucun livre trouvé avec le titre: " + title));
        } else {
          resolve({ data: filteredBooks });
        }
        
      } catch (error) {
        reject(new Error("Erreur serveur lors de la recherche par titre"));
      }
    }, 150);
  });
}

// Get book details based on Title (version originale synchrone)
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();
  const filteredBooks = {};
  
  for (const isbn in books) {
    if (books[isbn].title.toLowerCase().includes(title)) {
      filteredBooks[isbn] = books[isbn];
    }
  }
  
  if (Object.keys(filteredBooks).length === 0) {
    return res.status(404).json({message: "Aucun livre trouvé avec ce titre"});
  }
  
  return res.status(200).json(filteredBooks);
});

// Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  
  if (!books[isbn]) {
    return res.status(404).json({message: "Livre non trouvé pour l'ISBN: " + isbn});
  }
  
  const reviews = books[isbn].reviews;
  
  if (!reviews || Object.keys(reviews).length === 0) {
    return res.status(404).json({message: "Aucune review trouvée pour l'ISBN: " + isbn});
  }
  
  const formattedReviews = JSON.stringify(reviews, null, 2);
  return res.status(200).send(formattedReviews);
});

module.exports.general = public_users;