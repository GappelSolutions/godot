/**************************************************************************/
/*  godot.audio.position.worklet.js                                                      */
/**************************************************************************/
/*                         This file is part of:                          */
/*                             GODOT ENGINE                               */
/*                        https://godotengine.org                         */
/**************************************************************************/
/* Copyright (c) 2014-present Godot Engine contributors (see AUTHORS.md). */
/* Copyright (c) 2007-2014 Juan Linietsky, Ariel Manzur.                  */
/*                                                                        */
/* Permission is hereby granted, free of charge, to any person obtaining  */
/* a copy of this software and associated documentation files (the        */
/* "Software"), to deal in the Software without restriction, including    */
/* without limitation the rights to use, copy, modify, merge, publish,    */
/* distribute, sublicense, and/or sell copies of the Software, and to     */
/* permit persons to whom the Software is furnished to do so, subject to  */
/* the following conditions:                                              */
/*                                                                        */
/* The above copyright notice and this permission notice shall be         */
/* included in all copies or substantial portions of the Software.        */
/*                                                                        */
/* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,        */
/* EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF     */
/* MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. */
/* IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY   */
/* CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,   */
/* TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE      */
/* SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.                 */
/**************************************************************************/

class GodotPositionReportingProcessor extends AudioWorkletProcessor {
	static get parameterDescriptors() {
		return [
			{
				name: 'id',
				defaultValue: 0,
				minValue: 0,
				maxValue: 16777215,
				automationRate: 'k-rate',
			},
			{
				name: 'scale',
				defaultValue: 1,
				minValue: 0,
				maxValue: 4,
				automationRate: 'k-rate',
			},
		];
	}

	constructor() {
		super();
		this.id = 0;
		this.pending = 0;
		this.blocks = 0;
	}

	// Every message wakes the main thread, which only needs the position once a frame: report every 8th block (21 ms).
	process(inputs, _outputs, parameters) {
		const id = parameters['id'][0];
		if (id !== this.id) {
			this.id = id;
			this.pending = 0;
			this.blocks = 0;
		}
		if (inputs.length > 0) {
			const input = inputs[0];
			if (input.length > 0) {
				this.pending += input[0].length * parameters['scale'][0];
				if (++this.blocks >= 8) {
					this.port.postMessage([id, this.pending]);
					this.pending = 0;
					this.blocks = 0;
				}
			}
		}
		return true;
	}
}

registerProcessor('godot-position-reporting-processor', GodotPositionReportingProcessor);
