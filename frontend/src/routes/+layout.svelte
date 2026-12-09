<script lang="ts">
	import 'maplibre-gl/dist/maplibre-gl.css';
	import './layout.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" />
	<title>Flight Track Map</title>
</svelte:head>

{@render children()}
