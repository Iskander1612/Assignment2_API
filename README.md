User Profile API

This project is a simple web application that uses external APIs to show information about a random user and their country.

APIs used
	•	RandomUser API
	•	Countrylayer API
	•	ExchangeRate API

How it works
	1.	The server requests a random user from the RandomUser API.
	2.	The user’s country is taken from this response.
	3.	Using the country name, the server requests country information from the Countrylayer API.
	4.	The application gets the country name, capital city, languages, currency, and flag.
	5.	If the currency is available, the ExchangeRate API is used to compare the local currency with USD and KZT.
	6.	The server sends only cleaned data to the frontend.
	7.	The frontend displays the data on the page.

Handling missing data

Some data may not be returned by the Countrylayer API on the free plan.
If this happens, the application shows “Not available” and continues working correctly.

How to run the project
	1.	Install dependencies:
npm install
	2.	Create a .env file:
COUNTRYLAYER_KEY=840774dbef69a3c82ed15aef2f64d549
NEWSAPI_KEY=4908c9f26e13494eb833719c3c1f2b75
EXCHANGERATE_KEY=2220774923d9851fd8ac2509
	3.	Start the server:
npm run dev
	4.	Open the application in a browser:
http://localhost:3000

Notes
	•	API keys are stored in environment variables.
	•	All API requests are handled on the server.
	•	The frontend receives only processed JSON data.

Conclusion

This project shows how to work with APIs, process JSON data on the backend, and display the results on a web page in a simple way.