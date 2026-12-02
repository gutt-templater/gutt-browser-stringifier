const main = async function main(mountNode) {
	let scope
	let state
	const avatar_textarea = document.createElement('textarea')
	const avatar_div = document.createElement('div')
	const copy = Function.prototype.call.bind(Array.prototype.slice)
	const mountAnchr = anchr(0)
	const root_layer = new_layer(mountAnchr)
	const t_key_wrds = ['h2', 'class', 'subtitle', 'Sub Title', 'h3', 'bigger', 'smaller', 'div']
	const bool_attrs = []

	//ИДЕЯ: сделать стек из mountNode, хранить текущий mount
	//если проваливаемся в новый слой

	const chunks = {
		0: function (layer) {
			return [
				el(
					t_key_wrds[0],
					{
						[t_key_wrds[1]]: t_key_wrds[2]
					},
					[
						txt(t_key_wrds[3])
					]
				),
				el(t_key_wrds[7], {}, [
					layer.anchrs[1] = anchr('t1'),
				]),
				layer.anchrs[2] = anchr('e2'),
				layer.anchrs[3] = anchr('a3'),
				layer.anchrs[4] = anchr('e4'),
			]
		},
		2: function () {
			return [
				el(t_key_wrds[4], {}, [
					txt(t_key_wrds[5])
				])
			]
		},
		3: {
			0: function (layer) {
				return [
					el(t_key_wrds[7], {}, [
						layer.anchrs[1] = anchr('t3:1'),
						txt(' - '),
						layer.anchrs[2] = anchr('t3:2'),
						txt('. '),
						layer.anchrs[3] = anchr('t3:3')
					])
				]
			}
		},
		4: function () {
			return [
				el(t_key_wrds[4], {}, [
					txt(t_key_wrds[6])
				])
			]
		}
	}
	const iters = {
		3: function (key, value) {
			scope['index'] = key
			scope['item'] = value
		}
	}

	function run(layer) {
		layer.indx = -1

		upd_elems(layer, 0, chunks)

		if (!exsts(scope['content'])) scope['content'] = "Text <em>content</em>"
		if (!exsts(scope['a'])) scope['a'] = 1
		if (!exsts(scope['b'])) scope['b'] = 2
		if (!exsts(scope['arr'])) scope['arr'] = [1, 2, 3, 4]
		upd_var(layer, 1, scope['content'])

		if (scope['a'] > scope['b']) {
			upd_elems(layer, 2, chunks)
		}

		upd_arr(layer, 3, scope['arr'], chunks, function (layer, chunks) {
			layer.indx = -1

			// console.log('sublayer', layer)
			scope['concat'] = scope['index'] + ':' + scope['item']
			// проблема в том, что этот нулевой якорь находится в слое выше,
			// а тут используется локальный для каждой итерации обхода массива
			upd_elems(layer, 0, chunks)
			upd_var(layer, 1, scope['index'])
			upd_var(layer, 2, scope['item'])
			upd_var(layer, 3, scope['concat'])

			finish(layer)
		})

		if (scope['a'] < scope['b']) {
			upd_elems(layer, 4, chunks)
		}

		finish(layer)

		// console.log(layers)
	}

	if (arguments.length <= 2) {
		// root mounting
		scope = Object.assign({}, arguments[1])
		state = Object.assign({}, arguments[1])
	}

	mountNode.appendChild(mountAnchr)
	run(root_layer)

	function forEach(data, cb) {
		let field

		for (field in data) {
			if (data.hasOwnProperty(field)) {
				cb(data[field], field)
			}
		}
	}

	function new_layer(anchr) {
		return {
			indx: -1,
			st: [],
			elms: {},
			refs: {},
			anchrs: {0: anchr},
			subs: {}
		}
	}

	function exsts(e) {
		return typeof e !== 'undefined'
	}

	function el(tagname, attrs, body) {
		const el = el_ns(tagname)

		set_attrs(el, attrs)

		body.forEach(function (child) {
			el.appendChild(child)
		})

		return el
	}

	function el_ns(tn) {
		// if (svgTags.indexOf(tagname) > -1) {
		// 	return document.createElementNS('http://www.w3.org/2000/svg', tagname)
		// }

		return document.createElement(tn)
	}

	function set_attrs(el, attrs) {
		var cur_atts = el.getAttributeNames()
		var usd_attrs = []

		forEach(attrs, function (val, attr) {
			set_attr(el, attr, val)
			usd_attrs.push(attr)
		})

		forEach(cur_atts, function (attr) {
			if (usd_attrs.indexOf(attr) === -1) {
				el.removeAttribute(attr)
			}
		})
	}

	function set_attr(el, attr, val) {
		const frmtted = val === true ? '' : val

		if (bool_attrs.indexOf(attr) !== -1) {
			el[attr] = val
		} else if (!exsts(val) || val === null || val === false) {
			el.removeAttribute(attr)
		} else if (el.getAttribute(attr) !== frmtted) {
			el.setAttribute(attr, frmtted)
		}
	}

	function txt(content) {
		let value = content

		if (String(content).indexOf('&') !== -1) {
			avatar_textarea.innerHTML = content
			value = avatar_textarea.value
		}

		// if (lookaheadNode !== null) {
		// 	lookaheadNode.nodeValue = value

		// 	return lookaheadNode
		// }

		return document.createTextNode(value)
	}

	function anchr(indx) {
		return document.createComment(indx)
	}

	function upd_elems(layer, indx, chunks) {
		layer.indx++

		if (layer.indx >= layer.st.length || indx < layer.st[layer.indx]) {
			layer.st.splice(layer.indx, 0, indx)
			layer.elms[indx] = chunks[indx](layer)
			mnt_elms(layer, indx)
		} else if (indx > layer.st[layer.indx]) {
			// здесь удаляются элементы из пердыдущих инструкций, и нужно вызвать функцию ещё раз, чтобы вызвать текущую инструкцию
			rm_elms(layer, layer.st[layer.indx])
			layer.st.splice(layer.indx, 1)
			layer.indx--
			upd_elems(layer, indx, chunks)
		}
	}

	function finish(layer) {
		let indx = layer.indx + 1

		for (; indx < layer.st.length; indx++) {
			rm_elms(layer, layer.st[indx])
			layer.st.splice(indx, 1)
		}
	}

	function upd_var(layer, indx, content) {
		if (exsts(layer.elms[indx])) {
			rm_elms(layer, indx)
		} else {
			layer.elms[indx] = []
		}
		// if (exsts(layer.textCache[index]) && layer.textCache[index] !== content) {
		// 	remove(TEXT_NODE, layer, index)
		// }

		// if (!exists(layer.textCache[index]) || layer.textCache[index] !== content) {
		layer.elms[indx] = cr_elms_of_con(String(content))
		mnt_elms(layer, indx)
		// 	layer.textCache[index] = content
		// }
	}

	function upd_arr(layer, indx, content, chunks, cb) {
		const next_cache = new Map()
		const next_layers = {}
		let line = 0
		let shift_top = 0
		let shift_bottom = 0
		let currentAnchr = layer.anchrs[indx]
		let el
		let sub
		let temp_l

		sub = exsts(layer.subs[indx]) ? layer.subs[indx] : layer.subs[indx] = {
			lrs: {},
			che: new Map()
		}

		forEach(content, function (value, key) {
			iters[indx](key, value)

			const current = sub.che.get(value)
			const parent = currentAnchr.parentNode
			const next = currentAnchr.nextSibling
			let a, l, i

			if (exsts(current)) {
				l = sub.lrs[current]

				if (current + shift_top - shift_bottom > line) {
					shift_bottom = current + shift_top - line
				} else if (current + shift_top - shift_bottom < line) {
					shift_bottom--
					ib(l.anchrs[0], next, parent)
					mnt_elms(l, 0)
				}

				sub.che.delete(value)
			} else {
				l = new_layer(a = anchr('i' + line))
				ib(a, next, parent)
				shift_top++
			}

			cb(l, chunks[indx])
			next_layers[line] = l
			next_cache.set(value, line++)
			currentAnchr = l.anchrs[0]
		})

		const rm_list = sub.che.values()

		for (indx of rm_list) {
			temp_l = sub.lrs[indx]
			rm(temp_l.anchrs[0])
			temp_l.elms[0].forEach(rm)
		}

		sub.che = next_cache
		sub.lrs = next_layers
	}

	function cr_elms_of_con(content) {
		if (content.indexOf('<') !== -1 || content.indexOf('&') !== -1) {
			avatar_div.innerHTML = content

			return copy(avatar_div.childNodes)
		}

		return [txt(content)]
	}

	function mnt_elms(layer, indx) {
		layer.elms[indx].forEach(function (el) {
			ib(el, layer.anchrs[indx])
			if (el.parentNode === layer.anchrs[0].parentNode && layer.elms[0].indexOf(el) === -1) layer.elms[0].push(el)
		})
	}

	function rm_elms(layer, indx) {
		let pos

		layer.elms[indx].splice(0, layer.elms[indx].length).map(function (el) {
			rm(el)
			if (indx && (pos = layer.elms[0].indexOf(el)) !== -1) layer.elms[0].splice(pos, 1)
		})
	}

	function rm(el) {
		el.parentNode.removeChild(el)
	}

	function ib(el, an, par) {
		(par || an.parentNode).insertBefore(el, an)
	}

	function setState(props) {
		// if (arguments.length === 2) {
		//  component setState
		// 	scope = Object.assign({}, props)
		// 	state = Object.assign({}, arguments[1])
		// } else {
		//  root setState
			scope = Object.assign({}, props)
			state = Object.assign({}, props)
		// }

		run(root_layer)
	}
		console.log(root_layer)

	return setState
}

export default main
