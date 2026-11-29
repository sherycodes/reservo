import { builtinModules } from 'node:module';

export default (options) => ({
  externals: [
    options.externals[0],
    ({ request }, callback) => {
      const bare = request?.replace(/^node:/, '');
      if (bare && builtinModules.includes(bare)) {
        return callback(null, `node-commonjs ${request}`);
      }
      callback();
    },
  ],
});
