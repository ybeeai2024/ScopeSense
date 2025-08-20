import { LightningElement } from 'lwc';

export default class App extends LightningElement {
    message = 'Welcome to ScopeSense LWC!';
    description = '';
    estimate = null;
    isLoading = false;

    handleInput(event) {
        this.description = event.target.value;
    }

    get estimateButtonLabel() {
        return this.isLoading ? 'Estimating...' : 'Get Estimate';
    }

    get estimateError() {
        return this.estimate && this.estimate.error ? this.estimate.error : null;
    }

    get hasEstimate() {
        return this.estimate && !this.estimate.error;
    }

    get tasks() {
        return this.hasEstimate && this.estimate.tasks ? this.estimate.tasks : [];
    }

    get roles() {
        return this.hasEstimate && this.estimate.roles ? this.estimate.roles : [];
    }

    get assumptions() {
        return this.hasEstimate && this.estimate.assumptions ? this.estimate.assumptions : [];
    }

    get risks() {
        return this.hasEstimate && this.estimate.risks ? this.estimate.risks : [];
    }

    get timeEstimate() {
        return this.hasEstimate && this.estimate.time_estimate ? this.estimate.time_estimate : '';
    }

    getEstimate() {
        if (!this.description) {
            this.estimate = { error: 'Please enter a project description.' };
            return;
        }

        this.isLoading = true;
        fetch('http://localhost:5113/Estimate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ description: this.description })
        })
        .then(response => response.json())
        .then(data => {
            this.estimate = data;
            this.isLoading = false;
        })
        .catch(() => {
            this.estimate = { error: 'Error connecting to backend' };
            this.isLoading = false;
        });
    }

    copyJSON() {
        if (!this.hasEstimate) return;
        navigator.clipboard.writeText(JSON.stringify(this.estimate, null, 2));
    }

    downloadJSON() {
        if (!this.hasEstimate) return;
        const blob = new Blob([JSON.stringify(this.estimate, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'estimate.json';
        a.click();
        URL.revokeObjectURL(url);
    }
}