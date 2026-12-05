/**
 * Builds a clean WordPress.org-ready elementary-tabs.zip archive
 * containing strictly runtime files (build/, PHP entry, readme.txt, LICENSE).
 */
const fs = require( 'fs' );
const path = require( 'path' );
const AdmZip = require( 'adm-zip' );

const PLUGIN_SLUG = 'elementary-tabs';
const rootDir = path.resolve( __dirname, '..' );
const buildDir = path.join( rootDir, 'build' );
const outputZip = path.join( rootDir, `${ PLUGIN_SLUG }.zip` );

if ( ! fs.existsSync( path.join( buildDir, 'tabs', 'block.json' ) ) ) {
	console.error( 'Error: build/tabs/block.json not found. Run "npm run build" first.' );
	process.exit( 1 );
}

if ( fs.existsSync( outputZip ) ) {
	fs.unlinkSync( outputZip );
}

const zip = new AdmZip();

function addDirectoryRecursively( absDir, zipPrefix ) {
	const entries = fs.readdirSync( absDir, { withFileTypes: true } );
	for ( const entry of entries ) {
		if ( entry.name.startsWith( '.' ) ) {
			continue;
		}
		const fullPath = path.join( absDir, entry.name );
		const targetZipPath = `${ zipPrefix }/${ entry.name }`;
		if ( entry.isDirectory() ) {
			addDirectoryRecursively( fullPath, targetZipPath );
		} else {
			zip.addLocalFile( fullPath, zipPrefix );
		}
	}
}

addDirectoryRecursively( buildDir, `${ PLUGIN_SLUG }/build` );

const rootFiles = [ 'elementary-tabs.php', 'readme.txt', 'LICENSE' ];
for ( const fileName of rootFiles ) {
	const filePath = path.join( rootDir, fileName );
	if ( ! fs.existsSync( filePath ) ) {
		console.error( `Error: Required file "${ fileName }" is missing.` );
		process.exit( 1 );
	}
	zip.addLocalFile( filePath, PLUGIN_SLUG );
}

zip.writeZip( outputZip );
console.log( `Created clean plugin package: ${ outputZip }` );