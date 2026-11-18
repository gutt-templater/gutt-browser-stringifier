import boilerplate from './boilerplate'

function handleLayer(node, templateIndex, instructionIndex, ctx) {
	if (!ctx.templates[templateIndex]) {
		ctx.templates[templateIndex] = chainStatePush(instructionIndex, ctx.params.type === 'module')
	} else {
		console.log('THERE IS NO TEMPLATE FOR INDEX', templateIndex)
	}

	ctx.createInstructions[instructionIndex] = createInstruction(walk(node, templateIndex, instructionIndex, ctx), instructionIndex)
}

function walk(node, templateIndex, instructionIndex, ctx) {
	var result = []

	while (node) {
		// result.push(handleNode(node, templateIndex, instructionIndex, ctx))

		node = node.nextSibling
	}

	return result.filter(Boolean).join(',\n')
}

function main(args) {
	const params = Object.assign({ type: 'es' }, args)

	return function (ast, source, filepath) {
		var ctx = {
			createInstructions: {},
			templates: {},
			arrayInstructions: {},
			dynamicNodes: {},
			dynamicAttributes: {},
			executeInstructions: {},
			imports: {},
			componentInstuctions: {},
			textInstructions: {},
			tags: {},
			filepath,
			stack: [],
			index: 0,
			params,
			usedFunctions: [],
			useForEach: false
		}

		handleLayer(ast, 0, 0, ctx)

		return boilerplate(ctx, params)
	}
}

export default function (...args) {
	if (args.length === 1) {
		return main(args[0])
	}

	return main({})({ ...args })
}
