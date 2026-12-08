package at.pcgamingfreaks.controller;

import at.pcgamingfreaks.mapper.UserDtoMapper;
import at.pcgamingfreaks.model.enums.MediaSource;
import at.pcgamingfreaks.model.db.User;
import at.pcgamingfreaks.model.dto.UserDTO;
import at.pcgamingfreaks.model.repo.MediaSourceConnectionRepository;
import at.pcgamingfreaks.model.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RequiredArgsConstructor
@RestController
@RequestMapping("/user")
public class UserController {
	private final UserRepository userRepository;
	private final MediaSourceConnectionRepository mediaSourceConnectionRepository;

	@GetMapping("{username}")
	public ResponseEntity<UserDTO> user(@PathVariable String username) {
		return userRepository.findByUsername(username)
				.map(value -> ResponseEntity.ok(UserDtoMapper.map(value)))
				.orElseGet(() -> ResponseEntity.notFound().build());
	}

	@DeleteMapping("{username}/remove/{source}")
	@PreAuthorize("authentication.principal.username == #username")
	public void removeMediaSource(@PathVariable String username, @PathVariable MediaSource source) {
		User user = userRepository.findByUsername(username).orElseThrow(() -> new UsernameNotFoundException(username));
		mediaSourceConnectionRepository.deleteById(user.getConnections().get(source).getId());
		user.getConnections().put(source, null);
		userRepository.save(user);
	}

}
