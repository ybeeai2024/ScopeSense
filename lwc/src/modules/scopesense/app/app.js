// src/modules/scopesense/app/app.js
import { LightningElement } from 'lwc';

export default class App extends LightningElement {
    message = 'Welcome to ScopeSense LWC!';
    estimate = null;
    description = '';

    handleInput(event) {
        this.description = event.target.value;
    }

    getEstimate() {
        if (!this.description) {
            this.estimate = { error: 'Please enter a project description.' };
            return;
        }
        fetch('http://localhost:5113/Estimate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ description: this.description })
        })
        .then(response => response.json())
        .then(data => {
            this.estimate = data;
        })
        .catch(error => {
            this.estimate = { error: 'Error connecting to backend' };
        });
    }
    get estimateEntries() {
        if (!this.estimate) return [];
        return Object.entries(this.estimate);
    }

    get prettyEstimate() {
        if (!this.estimate) return '';
        if (typeof this.estimate === 'object') {
            return JSON.stringify(this.estimate, null, 2);
        }
        return this.estimate;
    }
}